-- NoteNode · 04 · File storage buckets and rules (images, clips, avatars, materials)
-- Limits: images 5 MB, clips 15 MB, avatars 2 MB (DEFAULT), materials 25 MB (DEFAULT).
-- Clip LENGTH (under 30 s) can't be checked by the database; the app checks it before upload.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('answer-images', 'answer-images', true,  5242880, array['image/png','image/jpeg','image/webp']),
  ('answer-clips',  'answer-clips',  true, 15728640, array['video/mp4','video/webm']),
  ('avatars',       'avatars',       true,  2097152, array['image/png','image/jpeg','image/webp']),
  ('materials',     'materials',     true, 26214400, array['application/pdf','image/png','image/jpeg'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "nn read files" on storage.objects;
drop policy if exists "nn upload own files" on storage.objects;
drop policy if exists "nn change own files" on storage.objects;
drop policy if exists "nn delete own files" on storage.objects;
drop policy if exists "nn admin materials write" on storage.objects;
drop policy if exists "nn admin materials update" on storage.objects;
drop policy if exists "nn admin materials delete" on storage.objects;

create policy "nn read files" on storage.objects for select to anon, authenticated
  using (bucket_id in ('answer-images','answer-clips','avatars','materials'));

-- Signed-in users can only write inside a folder named after their own user id: <user-id>/file.png
create policy "nn upload own files" on storage.objects for insert to authenticated
  with check (bucket_id in ('answer-images','answer-clips','avatars') and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "nn change own files" on storage.objects for update to authenticated
  using (bucket_id in ('answer-images','answer-clips','avatars') and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "nn delete own files" on storage.objects for delete to authenticated
  using (bucket_id in ('answer-images','answer-clips','avatars') and (storage.foldername(name))[1] = (select auth.uid())::text);

-- Only admins manage study materials
create policy "nn admin materials write" on storage.objects for insert to authenticated
  with check (bucket_id = 'materials' and (select public.is_admin()));
create policy "nn admin materials update" on storage.objects for update to authenticated
  using (bucket_id = 'materials' and (select public.is_admin()));
create policy "nn admin materials delete" on storage.objects for delete to authenticated
  using (bucket_id = 'materials' and (select public.is_admin()));
