-- FriendQuiz public reviews
-- Run this once in the Supabase SQL Editor.
-- Public visitors can submit reviews as pending and read approved reviews only.
-- Moderation (changing status to 'approved') is done by the site owner in Supabase.

create table if not exists public.friendquiz_reviews (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 2 and 40),
  rating smallint not null check (rating between 1 and 5),
  comment text not null check (char_length(btrim(comment)) between 10 and 500),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

create index if not exists friendquiz_reviews_approved_created_idx
  on public.friendquiz_reviews (created_at desc)
  where status = 'approved';

alter table public.friendquiz_reviews enable row level security;

drop policy if exists "Anyone can read approved FriendQuiz reviews" on public.friendquiz_reviews;
create policy "Anyone can read approved FriendQuiz reviews"
  on public.friendquiz_reviews
  for select
  to anon, authenticated
  using (status = 'approved');

drop policy if exists "Anyone can submit pending FriendQuiz reviews" on public.friendquiz_reviews;
create policy "Anyone can submit pending FriendQuiz reviews"
  on public.friendquiz_reviews
  for insert
  to anon, authenticated
  with check (status = 'pending');

-- Restrict the public API to only the columns the website needs.
revoke all on table public.friendquiz_reviews from anon, authenticated;
grant select (id, name, rating, comment, created_at, status)
  on table public.friendquiz_reviews to anon, authenticated;
grant insert (name, rating, comment)
  on table public.friendquiz_reviews to anon, authenticated;

