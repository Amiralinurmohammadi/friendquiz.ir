-- Batch confirmation for FQ Coin taps.
-- One authenticated request can award a batch while the server enforces the
-- existing account-bound 500-coin UTC daily limit and a short submission cooldown.

create or replace function public.collect_fq_coins(p_requested_count integer)
returns table(total_coins bigint, accepted boolean, awarded_count integer, daily_limit_reached boolean)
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
$$;

revoke all on function public.collect_fq_coins(integer) from public, anon, authenticated;
grant execute on function public.collect_fq_coins(integer) to authenticated;

notify pgrst, 'reload schema';
