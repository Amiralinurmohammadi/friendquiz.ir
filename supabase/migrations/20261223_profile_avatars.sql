-- FriendQuiz public profile avatars
-- Creates a public-read bucket for profile pictures, while restricting writes
-- and replacements to the authenticated user’s own avatar object.
insert into storage.buckets
  (id, name, public, file_size_limit, allowed_mime_types)
values
  ('avatars', 'avatars', true, 2097152, array['image/webp'])
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "FriendQuiz avatar insert own" on storage.objects;
create policy "FriendQuiz avatar insert own"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'avatars'
  and name = ((select auth.uid())::text || '/avatar.webp')
);

drop policy if exists "FriendQuiz avatar read own for upsert" on storage.objects;
create policy "FriendQuiz avatar read own for upsert"
on storage.objects
for select
to authenticated
using (
  bucket_id = 'avatars'
  and name = ((select auth.uid())::text || '/avatar.webp')
  and owner_id = (select auth.uid()::text)
);

drop policy if exists "FriendQuiz avatar update own" on storage.objects;
create policy "FriendQuiz avatar update own"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'avatars'
  and name = ((select auth.uid())::text || '/avatar.webp')
  and owner_id = (select auth.uid()::text)
)
with check (
  bucket_id = 'avatars'
  and name = ((select auth.uid())::text || '/avatar.webp')
  and owner_id = (select auth.uid()::text)
);

comment on table storage.buckets is
  'Supabase Storage buckets; FriendQuiz uses the avatars bucket for public profile photos.';
