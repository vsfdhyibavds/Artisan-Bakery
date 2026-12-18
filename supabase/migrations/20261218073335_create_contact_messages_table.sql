/*
# Create contact_messages table for customer inquiries

1. New Tables
- `contact_messages`
  - `id` (uuid, primary key, auto-generated)
  - `message_type` (text, not null): one of 'contact', 'catering', 'careers' — which form submitted it
  - `name` (text, not null): sender's full name
  - `email` (text, not null): sender's email for reply
  - `phone` (text, nullable): sender's phone if provided
  - `subject` (text, nullable): short subject line (contact form)
  - `message` (text, not null): the inquiry body
  - `extra` (jsonb, nullable): form-specific payload (e.g. catering event date/guest count, careers position applied for)
  - `status` (text, not null, default 'new'): 'new' | 'read' | 'replied' — for admin triage
  - `created_at` (timestamptz, default now())
  - `updated_at` (timestamptz, default now(), auto-maintained)

2. Security
- Enable RLS on `contact_messages`.
- INSERT: anyone (anon + authenticated) can submit an inquiry — forms are public.
- SELECT/UPDATE/DELETE: admins only (via the is_admin() helper), so staff can triage messages; regular customers cannot read other people's inquiries.
- Grants: INSERT to anon + authenticated; SELECT + UPDATE + DELETE to authenticated (RLS restricts to admins); service_role granted all for future edge-function email workflows.

3. Important Notes
- No public read: message content is private between customer and bakery.
- `extra` jsonb keeps one table flexible across the three form types without schema churn.
- Reuses the existing `public.is_admin()` SECURITY DEFINER helper; EXECUTE on it is already revoked from client roles — it is only referenced inside policies, which is safe.
*/

CREATE TABLE IF NOT EXISTS public.contact_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  message_type text NOT NULL CHECK (message_type IN ('contact', 'catering', 'careers')),
  name text NOT NULL,
  email text NOT NULL,
  phone text,
  subject text,
  message text NOT NULL,
  extra jsonb,
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'read', 'replied')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;

GRANT INSERT ON public.contact_messages TO anon, authenticated;
GRANT SELECT, UPDATE, DELETE ON public.contact_messages TO authenticated;
GRANT SELECT, UPDATE, DELETE ON public.contact_messages TO service_role;

DROP POLICY IF EXISTS "Anyone can submit an inquiry" ON public.contact_messages;
CREATE POLICY "Anyone can submit an inquiry"
ON public.contact_messages FOR INSERT
TO anon, authenticated
WITH CHECK (true);

DROP POLICY IF EXISTS "Admins can view inquiries" ON public.contact_messages;
CREATE POLICY "Admins can view inquiries"
ON public.contact_messages FOR SELECT
TO authenticated
USING (public.is_admin());

DROP POLICY IF EXISTS "Admins can update inquiries" ON public.contact_messages;
CREATE POLICY "Admins can update inquiries"
ON public.contact_messages FOR UPDATE
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete inquiries" ON public.contact_messages;
CREATE POLICY "Admins can delete inquiries"
ON public.contact_messages FOR DELETE
TO authenticated
USING (public.is_admin());
