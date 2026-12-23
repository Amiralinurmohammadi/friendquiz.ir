-- Run once in Supabase SQL Editor for an existing FriendQuiz reviews table.
-- Existing anonymous reviews keep their current status and remain unlinked (user_id = NULL).
-- New reviews require a signed-in Supabase account. Each account can submit only once.

alter table public.friendquiz_reviews
  add column if not exists user_id uuid references auth.users(id) on delete set null;

create unique index if not exists friendquiz_reviews_one_per_user_idx
  on public.friendquiz_reviews (user_id)
  where user_id is not null;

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
  on public.friendquiz_reviews to anon, authenticated;
grant insert (name, rating, comment, user_id)
  on public.friendquiz_reviews to authenticated;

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
