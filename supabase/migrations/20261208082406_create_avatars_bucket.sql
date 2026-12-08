/*
# Create avatars storage bucket

1. Storage
- New bucket `avatars` (public read) for customer profile pictures.
2. Security (storage.objects policies)
- Authenticated users may upload/update/delete files only inside their own
  folder, named by their user id (first path segment = auth.uid()).
- Anyone (anon + authenticated) may READ files, because the bucket is public
  and avatars are shown on profile/reviews.
3. Notes
- Public read is intentional for profile pictures (like the review avatars).
- Uploads are restricted to the owner's folder; nobody can overwrite
  another user's image.
*/

INSERT INTO storage.buckets (id, name, public)
VALUES ('avatars', 'avatars', true)
ON CONFLICT (id) DO NOTHING;

-- Public read of avatars
DROP POLICY IF EXISTS "Public can view avatars" ON storage.objects;
CREATE POLICY "Public can view avatars"
ON storage.objects FOR SELECT
TO anon, authenticated
USING (bucket_id = 'avatars');

-- Signed-in users manage only their own folder (files named "<uid>/...")
DROP POLICY IF EXISTS "Users can upload own avatar" ON storage.objects;
CREATE POLICY "Users can upload own avatar"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text);

DROP POLICY IF EXISTS "Users can update own avatar" ON storage.objects;
CREATE POLICY "Users can update own avatar"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text);

DROP POLICY IF EXISTS "Users can delete own avatar" ON storage.objects;
CREATE POLICY "Users can delete own avatar"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text);