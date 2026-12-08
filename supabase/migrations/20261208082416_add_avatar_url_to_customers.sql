/*
# Add avatar_url to customers

1. Modified tables
- `customers`: add `avatar_url text NULL` — public URL of the user's profile
  picture in the `avatars` storage bucket.
2. Security
- No policy changes; column is written through existing owner-scoped UPDATE
  policy on customers.
3. Notes
- Nullable so existing rows are unaffected.
*/

ALTER TABLE public.customers
ADD COLUMN IF NOT EXISTS avatar_url text;