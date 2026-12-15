-- FriendQuiz account authentication schema
-- Run this file once in the Supabase SQL Editor before enabling public sign-up.
-- It does not modify the existing friendquiz_reviews table or its policies.

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null,
  display_name text not null,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_username_format check (username ~ '^[a-z0-9_]{3,24}$'),
  constraint profiles_display_name_length check (char_length(btrim(display_name)) between 2 and 40)
);

create unique index if not exists profiles_username_lower_unique
  on public.profiles (lower(username));

alter table public.profiles enable row level security;

revoke all on table public.profiles from anon, authenticated;
grant select on table public.profiles to authenticated;
grant update (username, display_name, avatar_url) on table public.profiles to authenticated;

drop policy if exists "Users can read their own FriendQuiz profile" on public.profiles;
create policy "Users can read their own FriendQuiz profile"
  on public.profiles for select to authenticated
  using ((select auth.uid()) = id);

drop policy if exists "Users can update their own FriendQuiz profile" on public.profiles;
create policy "Users can update their own FriendQuiz profile"
  on public.profiles for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

create or replace function public.friendquiz_set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

revoke all on function public.friendquiz_set_updated_at() from public, anon, authenticated;

drop trigger if exists friendquiz_profiles_set_updated_at on public.profiles;
create trigger friendquiz_profiles_set_updated_at
before update on public.profiles
for each row execute function public.friendquiz_set_updated_at();

create or replace function public.friendquiz_handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_username text;
  v_display_name text;
begin
  v_username := lower(coalesce(new.raw_user_meta_data ->> 'username', ''));
  v_display_name := btrim(coalesce(new.raw_user_meta_data ->> 'display_name', ''));

  if v_username !~ '^[a-z0-9_]{3,24}$' then
    raise exception using errcode = '23514', message = 'Invalid FriendQuiz username';
  end if;

  if char_length(v_display_name) < 2 or char_length(v_display_name) > 40 then
    raise exception using errcode = '23514', message = 'Invalid FriendQuiz display name';
  end if;

  insert into public.profiles (id, username, display_name)
  values (new.id, v_username, v_display_name);

  return new;
end;
$$;

revoke all on function public.friendquiz_handle_new_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created_friendquiz_profile on auth.users;
create trigger on_auth_user_created_friendquiz_profile
after insert on auth.users
for each row execute function public.friendquiz_handle_new_user();

create or replace function public.is_username_available(candidate text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select case
    when candidate is null or candidate !~ '^[A-Za-z0-9_]{3,24}$' then false
    else not exists (
      select 1
      from public.profiles as p
      where lower(p.username) = lower(candidate)
    )
  end;
$$;

revoke all on function public.is_username_available(text) from public, anon, authenticated;
grant execute on function public.is_username_available(text) to anon, authenticated;

-- Optional public avatar bucket. Files are readable publicly, but only each
-- authenticated owner can upload, replace, or delete files inside their UUID folder.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'friendquiz-avatars',
  'friendquiz-avatars',
  true,
  2097152,
  array['image/png', 'image/jpeg', 'image/webp']
)
on conflict (id) do nothing;

drop policy if exists "Anyone can view FriendQuiz avatars" on storage.objects;
create policy "Anyone can view FriendQuiz avatars"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'friendquiz-avatars');

drop policy if exists "Users can upload their own FriendQuiz avatar" on storage.objects;
create policy "Users can upload their own FriendQuiz avatar"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'friendquiz-avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "Users can update their own FriendQuiz avatar" on storage.objects;
create policy "Users can update their own FriendQuiz avatar"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'friendquiz-avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id = 'friendquiz-avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "Users can delete their own FriendQuiz avatar" on storage.objects;
create policy "Users can delete their own FriendQuiz avatar"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'friendquiz-avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

-- Existing users without a profile are intentionally not auto-assigned a
-- username: the owner should review those accounts before any manual backfill.
