-- FriendQuiz FQ Coin global leaderboard
-- Run once in the Supabase SQL Editor for project klmbahwnrrnraxftfkhk.
-- Scores are server-side, account-bound virtual game points (not money).
-- Clients can never write an arbitrary balance: collect_fq_coin() adds exactly one.
-- Only display_name, total coins and rank are returned by the public leaderboard RPC.

create table if not exists public.fq_coin_scores (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'FriendQuiz Player'
    check (char_length(btrim(display_name)) between 1 and 30),
  coins bigint not null default 0 check (coins >= 0),
  last_earned_at timestamptz,
  daily_earned_on date not null default (now() at time zone 'UTC')::date,
  daily_earned_count integer not null default 0 check (daily_earned_count between 0 and 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.fq_coin_scores enable row level security;

-- No direct table reads or writes are granted. All access goes through the
-- narrowly-scoped functions below.
revoke all on table public.fq_coin_scores from anon, authenticated;

create or replace function public.get_my_fq_coin_balance()
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_coins bigint;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  select s.coins into v_coins
  from public.fq_coin_scores as s
  where s.user_id = v_user_id;

  return coalesce(v_coins, 0);
end;
$$;

create or replace function public.collect_fq_coin()
returns table(total_coins bigint, accepted boolean)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_display_name text;
  v_coins bigint;
  v_last_earned_at timestamptz;
  v_daily_earned_on date;
  v_daily_earned_count integer;
  v_today date;
  v_now timestamptz;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  v_display_name := nullif(
    left(btrim(coalesce(auth.jwt() -> 'user_metadata' ->> 'display_name', '')), 30),
    ''
  );
  if v_display_name is null then
    v_display_name := 'FriendQuiz Player';
  end if;

  insert into public.fq_coin_scores (user_id, display_name, coins)
  values (v_user_id, v_display_name, 0)
  on conflict (user_id) do nothing;

  select s.coins, s.last_earned_at, s.daily_earned_on, s.daily_earned_count
    into v_coins, v_last_earned_at, v_daily_earned_on, v_daily_earned_count
  from public.fq_coin_scores as s
  where s.user_id = v_user_id
  for update;

  v_now := clock_timestamp();
  v_today := (v_now at time zone 'UTC')::date;
  if v_daily_earned_on <> v_today then
    v_daily_earned_count := 0;
  end if;

  -- Server-side cooldown plus a hard daily account cap limits scripted farming.
  if v_last_earned_at is not null
     and v_last_earned_at > v_now - interval '1 second' then
    return query select v_coins, false;
    return;
  end if;
  if v_daily_earned_count >= 500 then
    return query select v_coins, false;
    return;
  end if;

  update public.fq_coin_scores as s
  set coins = s.coins + 1,
      display_name = v_display_name,
      last_earned_at = v_now,
      daily_earned_on = v_today,
      daily_earned_count = v_daily_earned_count + 1,
      updated_at = v_now
  where s.user_id = v_user_id
  returning s.coins into v_coins;

  return query select v_coins, true;
end;
$$;



-- Batch confirmation lets authenticated users save multiple collected taps at once.
-- The server validates the batch size and keeps the existing 500-coin UTC daily cap.
create or replace function public.collect_fq_coins(p_requested_count integer)
returns table(total_coins bigint, accepted boolean, awarded_count integer, daily_limit_reached boolean)
language plpgsql
security definer
set search_path = ''
as $
declare
  v_user_id uuid := auth.uid();
  v_display_name text;
  v_coins bigint;
  v_last_earned_at timestamptz;
  v_daily_earned_on date;
  v_daily_earned_count integer;
  v_today date;
  v_now timestamptz;
  v_awarded_count integer;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;
  if p_requested_count is null or p_requested_count < 1 or p_requested_count > 500 then
    raise exception 'Requested coin batch must be between 1 and 500';
  end if;

  v_display_name := nullif(
    left(btrim(coalesce(auth.jwt() -> 'user_metadata' ->> 'display_name', '')), 30),
    ''
  );
  if v_display_name is null then
    v_display_name := 'FriendQuiz Player';
  end if;

  insert into public.fq_coin_scores (user_id, display_name, coins)
  values (v_user_id, v_display_name, 0)
  on conflict (user_id) do nothing;

  select s.coins, s.last_earned_at, s.daily_earned_on, s.daily_earned_count
    into v_coins, v_last_earned_at, v_daily_earned_on, v_daily_earned_count
  from public.fq_coin_scores as s
  where s.user_id = v_user_id
  for update;

  v_now := clock_timestamp();
  v_today := (v_now at time zone 'UTC')::date;
  if v_daily_earned_on <> v_today then
    v_daily_earned_count := 0;
  end if;

  -- A short server-side cooldown limits repeated batch submissions.
  if v_last_earned_at is not null
     and v_last_earned_at > v_now - interval '1 second' then
    return query select v_coins, false, 0, false;
    return;
  end if;
  if v_daily_earned_count >= 500 then
    return query select v_coins, false, 0, true;
    return;
  end if;

  v_awarded_count := least(p_requested_count, 500 - v_daily_earned_count);

  update public.fq_coin_scores as s
  set coins = s.coins + v_awarded_count,
      display_name = v_display_name,
      last_earned_at = v_now,
      daily_earned_on = v_today,
      daily_earned_count = v_daily_earned_count + v_awarded_count,
      updated_at = v_now
  where s.user_id = v_user_id
  returning s.coins into v_coins;

  return query select v_coins, true, v_awarded_count,
    (v_daily_earned_count + v_awarded_count) >= 500;
end;
$;

revoke all on function public.collect_fq_coins(integer) from public, anon, authenticated;
grant execute on function public.collect_fq_coins(integer) to authenticated;

create or replace function public.get_fq_coin_leaderboard()
returns table("position" bigint, player_name text, total_coins bigint, is_you boolean)
language sql
stable
security definer
set search_path = ''
as $$
  select
    row_number() over (order by s.coins desc, s.created_at asc) as position,
    s.display_name as player_name,
    s.coins as total_coins,
    (s.user_id = auth.uid()) as is_you
  from public.fq_coin_scores as s
  order by s.coins desc, s.created_at asc
  limit 10;
$$;

-- Prevent the default PUBLIC EXECUTE grant from exposing the private balance
-- or coin-collection function to anonymous visitors.
revoke all on function public.get_my_fq_coin_balance() from public, anon, authenticated;
revoke all on function public.collect_fq_coin() from public, anon, authenticated;
revoke all on function public.get_fq_coin_leaderboard() from public, anon, authenticated;

grant execute on function public.get_my_fq_coin_balance() to authenticated;
grant execute on function public.collect_fq_coin() to authenticated;
grant execute on function public.get_fq_coin_leaderboard() to anon, authenticated;

comment on table public.fq_coin_scores is
  'Account-bound FriendQuiz virtual FQ Coin scores for the public top-10 leaderboard. No cash value.';

-- Refresh the PostgREST function schema cache.
notify pgrst, 'reload schema';
