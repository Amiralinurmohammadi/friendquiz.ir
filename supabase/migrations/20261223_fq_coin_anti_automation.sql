-- FriendQuiz FQ Coin anti-automation migration.
-- Review and run manually in Supabase SQL Editor. This file is not auto-executed.
alter table public.fq_coin_scores
  add column if not exists daily_earned_on date not null default (now() at time zone 'UTC')::date,
  add column if not exists daily_earned_count integer not null default 0;

update public.fq_coin_scores
set daily_earned_on = (now() at time zone 'UTC')::date,
    daily_earned_count = 0
where daily_earned_on is null or daily_earned_count is null;

alter table public.fq_coin_scores
  drop constraint if exists fq_coin_scores_daily_earned_count_check;
alter table public.fq_coin_scores
  add constraint fq_coin_scores_daily_earned_count_check
  check (daily_earned_count between 0 and 500);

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

revoke all on function public.collect_fq_coin() from public, anon, authenticated;
grant execute on function public.collect_fq_coin() to authenticated;
notify pgrst, 'reload schema';
