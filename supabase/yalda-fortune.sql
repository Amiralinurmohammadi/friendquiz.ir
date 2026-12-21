-- FriendQuiz Yalda Friendship Fortune
-- Apply this migration ONCE in Supabase SQL Editor.
-- Uses server time in Asia/Tehran, Jalali date conversion, and unique yearly claims.
-- The website uses only the public anon/publishable key. Never place a service_role key in client code.

create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;

create or replace function public.fq_gregorian_to_jalali(p_date date)
returns table (jy integer, jm integer, jd integer)
language plpgsql
immutable
strict
parallel safe
as $function$
declare
  g_year integer := extract(year from p_date)::integer;
  g_month integer := extract(month from p_date)::integer;
  g_day integer := extract(day from p_date)::integer;
  g_year_offset integer;
  g_days integer;
  j_days integer;
  g_month_days integer[] := array[0,31,59,90,120,151,181,212,243,273,304,334];
begin
  g_year_offset := g_year - 1600;
  g_days := 365 * g_year_offset
    + ((g_year_offset + 3) / 4)
    - ((g_year_offset + 99) / 100)
    + ((g_year_offset + 399) / 400)
    + g_day + g_month_days[g_month] - 1;

  if g_month > 2 and (
    (mod(g_year, 4) = 0 and mod(g_year, 100) <> 0) or mod(g_year, 400) = 0
  ) then
    g_days := g_days + 1;
  end if;

  j_days := g_days - 79;
  jy := 979 + 33 * (j_days / 12053);
  j_days := mod(j_days, 12053);
  jy := jy + 4 * (j_days / 1461);
  j_days := mod(j_days, 1461);

  if j_days >= 366 then
    jy := jy + ((j_days - 1) / 365);
    j_days := mod(j_days - 1, 365);
  end if;

  if j_days < 186 then
    jm := 1 + (j_days / 31);
    jd := 1 + mod(j_days, 31);
  else
    jm := 7 + ((j_days - 186) / 30);
    jd := 1 + mod(j_days - 186, 30);
  end if;

  return next;
end;
$function$;

create table if not exists public.friendquiz_yalda_fortunes (
  id uuid primary key default gen_random_uuid(),
  yalda_year integer not null,
  user_id uuid null references auth.users(id) on delete cascade,
  guest_token_hash text null,
  fortune_id integer not null check (fortune_id between 1 and 50),
  locale text not null check (locale in ('fa', 'en', 'de', 'es')),
  claimed_at timestamptz not null default now(),
  constraint friendquiz_yalda_identity_check check (
    (user_id is not null and guest_token_hash is null)
    or
    (user_id is null and guest_token_hash is not null)
  )
);

create unique index if not exists friendquiz_yalda_one_claim_per_user_year
  on public.friendquiz_yalda_fortunes (yalda_year, user_id)
  where user_id is not null;

create unique index if not exists friendquiz_yalda_one_claim_per_guest_year
  on public.friendquiz_yalda_fortunes (yalda_year, guest_token_hash)
  where user_id is null;

alter table public.friendquiz_yalda_fortunes enable row level security;

-- No direct table access for browser roles. Only the guarded RPC functions below can read or write claims.
revoke all on table public.friendquiz_yalda_fortunes from public, anon, authenticated;

create or replace function public.fq_next_yalda_start(p_from timestamptz default now())
returns timestamptz
language plpgsql
stable
security definer
set search_path = public, extensions, pg_temp
as $function$
declare
  v_local timestamp without time zone := p_from at time zone 'Asia/Tehran';
  v_date date;
  v_jy integer;
  v_jm integer;
  v_jd integer;
  i integer;
begin
  for i in 0..370 loop
    v_date := v_local::date + i;
    select j.jy, j.jm, j.jd
      into v_jy, v_jm, v_jd
      from public.fq_gregorian_to_jalali(v_date) as j;

    if v_jm = 9 and v_jd = 30
       and (v_date > v_local::date or v_local::time < time '16:00:00') then
      return make_timestamptz(
        extract(year from v_date)::integer,
        extract(month from v_date)::integer,
        extract(day from v_date)::integer,
        16, 0, 0,
        'Asia/Tehran'
      );
    end if;
  end loop;

  return null;
end;
$function$;

create or replace function public.friendquiz_get_yalda_fortune(p_guest_token text default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, extensions, pg_temp
as $function$
declare
  v_user_id uuid := auth.uid();
  v_guest_hash text;
  v_local timestamp without time zone := now() at time zone 'Asia/Tehran';
  v_jy integer;
  v_jm integer;
  v_jd integer;
  v_yalda_year integer;
  v_open boolean;
  v_claim public.friendquiz_yalda_fortunes%rowtype;
  v_next timestamptz := public.fq_next_yalda_start(now());
begin
  if v_user_id is null then
    if p_guest_token is null or p_guest_token !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
      raise exception 'A valid guest token is required.';
    end if;
    v_guest_hash := encode(digest(convert_to(lower(p_guest_token), 'UTF8'), 'sha256'), 'hex');
  end if;

  select j.jy, j.jm, j.jd
    into v_jy, v_jm, v_jd
    from public.fq_gregorian_to_jalali(v_local::date) as j;

  v_open :=
    (v_jm = 9 and v_jd = 30 and v_local::time >= time '16:00:00')
    or
    (v_jm = 10 and v_jd = 1 and v_local::time < time '08:00:00');

  -- Before this year's Yalda, keep showing the most recent completed Yalda result.
  v_yalda_year := case when v_open or v_jm >= 10 then v_jy else v_jy - 1 end;

  select *
    into v_claim
    from public.friendquiz_yalda_fortunes f
   where f.yalda_year = v_yalda_year
     and (
       (v_user_id is not null and f.user_id = v_user_id)
       or
       (v_user_id is null and f.user_id is null and f.guest_token_hash = v_guest_hash)
     )
   limit 1;

  if found then
    return jsonb_build_object(
      'status', 'claimed',
      'is_open', v_open,
      'yalda_year', v_claim.yalda_year,
      'fortune_id', v_claim.fortune_id,
      'locale', v_claim.locale,
      'claimed_at', v_claim.claimed_at,
      'next_open_at', v_next,
      'already_claimed', true
    );
  end if;

  return jsonb_build_object(
    'status', case when v_open then 'available' else 'closed' end,
    'is_open', v_open,
    'yalda_year', v_yalda_year,
    'next_open_at', v_next,
    'already_claimed', false
  );
end;
$function$;

create or replace function public.friendquiz_claim_yalda_fortune(
  p_guest_token text default null,
  p_locale text default 'fa'
)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public, extensions, pg_temp
as $function$
declare
  v_user_id uuid := auth.uid();
  v_guest_hash text;
  v_local timestamp without time zone := now() at time zone 'Asia/Tehran';
  v_jy integer;
  v_jm integer;
  v_jd integer;
  v_open boolean;
  v_inserted integer;
  v_claim public.friendquiz_yalda_fortunes%rowtype;
  v_locale text := case when p_locale in ('fa','en','de','es') then p_locale else 'fa' end;
begin
  if v_user_id is null then
    if p_guest_token is null or p_guest_token !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
      raise exception 'A valid guest token is required.';
    end if;
    v_guest_hash := encode(digest(convert_to(lower(p_guest_token), 'UTF8'), 'sha256'), 'hex');
  end if;

  select j.jy, j.jm, j.jd
    into v_jy, v_jm, v_jd
    from public.fq_gregorian_to_jalali(v_local::date) as j;

  v_open :=
    (v_jm = 9 and v_jd = 30 and v_local::time >= time '16:00:00')
    or
    (v_jm = 10 and v_jd = 1 and v_local::time < time '08:00:00');

  if not v_open then
    return jsonb_build_object(
      'status', 'closed',
      'is_open', false,
      'next_open_at', public.fq_next_yalda_start(now())
    );
  end if;

  -- Unique partial indexes make simultaneous requests from multiple tabs safe.
  insert into public.friendquiz_yalda_fortunes (
    yalda_year, user_id, guest_token_hash, fortune_id, locale
  )
  values (
    v_jy,
    v_user_id,
    case when v_user_id is null then v_guest_hash else null end,
    floor(random() * 50)::integer + 1,
    v_locale
  )
  on conflict do nothing;

  get diagnostics v_inserted = row_count;

  select *
    into v_claim
    from public.friendquiz_yalda_fortunes f
   where f.yalda_year = v_jy
     and (
       (v_user_id is not null and f.user_id = v_user_id)
       or
       (v_user_id is null and f.user_id is null and f.guest_token_hash = v_guest_hash)
     )
   limit 1;

  if not found then
    raise exception 'Could not load the saved Yalda fortune.';
  end if;

  return jsonb_build_object(
    'status', 'claimed',
    'is_open', true,
    'yalda_year', v_claim.yalda_year,
    'fortune_id', v_claim.fortune_id,
    'locale', v_claim.locale,
    'claimed_at', v_claim.claimed_at,
    'already_claimed', (v_inserted = 0)
  );
end;
$function$;

-- Internal helpers are not exposed to browser roles.
revoke all on function public.fq_gregorian_to_jalali(date) from public, anon, authenticated;
revoke all on function public.fq_next_yalda_start(timestamptz) from public, anon, authenticated;

-- The website may only call these two security-definer functions.
revoke all on function public.friendquiz_get_yalda_fortune(text) from public;
revoke all on function public.friendquiz_claim_yalda_fortune(text, text) from public;
grant execute on function public.friendquiz_get_yalda_fortune(text) to anon, authenticated;
grant execute on function public.friendquiz_claim_yalda_fortune(text, text) to anon, authenticated;

-- Quick manual date check after applying:
-- select * from public.fq_gregorian_to_jalali(date '2026-12-21');
-- Expected: 1405 / 9 / 30 (30 Azar 1405).
