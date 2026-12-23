-- FriendQuiz public reviews
-- Public visitors can read approved reviews.
-- Only authenticated users can submit one pending review per account.
-- A submitted review cannot be edited by the public client.

create table if not exists public.friendquiz_reviews (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 2 and 40),
  rating smallint not null check (rating between 1 and 5),
  comment text not null check (char_length(btrim(comment)) between 10 and 500),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  user_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

alter table public.friendquiz_reviews
  add column if not exists user_id uuid references auth.users(id) on delete set null;

create index if not exists friendquiz_reviews_approved_created_idx
  on public.friendquiz_reviews (created_at desc)
  where status = 'approved';

create unique index if not exists friendquiz_reviews_one_per_user_idx
  on public.friendquiz_reviews (user_id)
  where user_id is not null;

alter table public.friendquiz_reviews enable row level security;

drop policy if exists "Anyone can read approved FriendQuiz reviews" on public.friendquiz_reviews;
create policy "Anyone can read approved FriendQuiz reviews"
  on public.friendquiz_reviews
  for select
  to anon, authenticated
  using (status = 'approved');

drop policy if exists "Users can read their own FriendQuiz review" on public.friendquiz_reviews;

drop policy if exists "Anyone can submit pending FriendQuiz reviews" on public.friendquiz_reviews;
drop policy if exists "Authenticated users can submit one pending FriendQuiz review" on public.friendquiz_reviews;
create policy "Authenticated users can submit one pending FriendQuiz review"
  on public.friendquiz_reviews
  for insert
  to authenticated
  with check (status = 'pending' and user_id = (select auth.uid()));

revoke all on table public.friendquiz_reviews from anon, authenticated;
grant select (id, name, rating, comment, created_at, status)
  on table public.friendquiz_reviews to anon, authenticated;
grant insert (name, rating, comment, user_id)
  on table public.friendquiz_reviews to authenticated;

create or replace function public.has_friendquiz_review()
returns boolean
language sql
stable
security definer
set search_path = ''
as 'select exists (
    select 1
    from public.friendquiz_reviews
    where user_id = auth.uid()
  );';

revoke all on function public.has_friendquiz_review() from PUBLIC, anon, authenticated;
grant execute on function public.has_friendquiz_review() to authenticated;
