-- Private bucket for optional property photos from the lead form.
-- Limits are enforced by Storage itself, not just the UI.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'lead-photos', 'lead-photos', false, 5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif']
)
on conflict (id) do nothing;

-- Visitors upload via one-time signed upload URLs issued by the server
-- (no insert policy needed). Admins may read objects, which is what
-- createSignedUrls() checks when they view photos.
create policy "Admins can read lead photos"
  on storage.objects for select to authenticated
  using (bucket_id = 'lead-photos' and (select public.is_admin()));
