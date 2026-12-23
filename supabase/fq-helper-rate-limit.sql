-- FQ Helper server-side rate and daily quota.
-- Run only after reviewing this migration in the Supabase SQL Editor.
create table if not exists public.fq_helper_rate_limits (
  visitor_hash text primary key,
  window_started_at timestamptz not null default now(),
  request_count integer not null default 1,
  daily_window date not null default (now() at time zone 'UTC')::date,
  daily_request_count integer not null default 0,
  updated_at timestamptz not null default now()
);
alter table public.fq_helper_rate_limits
  add column if not exists daily_window date not null default (now() at time zone 'UTC')::date,
  add column if not exists daily_request_count integer not null default 0;
alter table public.fq_helper_rate_limits enable row level security;
revoke all on table public.fq_helper_rate_limits from anon, authenticated;

create or replace function public.consume_fq_helper_rate_limit(
  p_visitor_hash text,
  p_limit integer default 10,
  p_window_seconds integer default 60,
  p_daily_limit integer default 50
) returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_count integer;
  v_daily_count integer;
  v_today date := (now() at time zone 'UTC')::date;
begin
  if p_visitor_hash is null or length(p_visitor_hash) <> 64
     or p_limit < 1 or p_limit > 100
     or p_window_seconds < 1 or p_window_seconds > 3600
     or p_daily_limit < 1 or p_daily_limit > 500 then
    raise exception 'Invalid rate-limit parameters';
  end if;

  insert into public.fq_helper_rate_limits(
    visitor_hash, window_started_at, request_count,
    daily_window, daily_request_count, updated_at
  ) values (p_visitor_hash, now(), 1, v_today, 1, now())
  on conflict(visitor_hash) do update set
    request_count = case
      when public.fq_helper_rate_limits.window_started_at <= now() - make_interval(secs => p_window_seconds)
      then 1 else public.fq_helper_rate_limits.request_count + 1 end,
    window_started_at = case
      when public.fq_helper_rate_limits.window_started_at <= now() - make_interval(secs => p_window_seconds)
      then now() else public.fq_helper_rate_limits.window_started_at end,
    daily_request_count = case
      when public.fq_helper_rate_limits.daily_window <> v_today
      then 1 else public.fq_helper_rate_limits.daily_request_count + 1 end,
    daily_window = v_today,
    updated_at = now()
  returning request_count, daily_request_count
  into v_count, v_daily_count;

  return v_count <= p_limit and v_daily_count <= p_daily_limit;
end;
$$;

do $
begin
  if to_regprocedure('public.consume_fq_helper_rate_limit(text,integer,integer)') is not null then
    execute 'revoke all on function public.consume_fq_helper_rate_limit(text,integer,integer) from public, anon, authenticated';
  end if;
end
$;
revoke all on function public.consume_fq_helper_rate_limit(text,integer,integer,integer) from public, anon, authenticated;
grant execute on function public.consume_fq_helper_rate_limit(text,integer,integer,integer) to service_role;

-- Suggested weekly cleanup (configure a scheduled database job only after review):
-- delete from public.fq_helper_rate_limits where updated_at < now() - interval '30 days';
