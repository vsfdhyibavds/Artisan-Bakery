# Project memory

## Product intent & audience

- E-commerce / product platform with product cards, star ratings, and customer reviews
- Customers can write reviews; reviews require admin approval before public display
- Customer accounts with profile editing and self-service password management
- Profile picture upload on the Profile page with crop-and-frame step, persisted via `customers.avatar_url`
- Stripe payments integration
- Supabase backend (auth, database, storage, edge functions)
- Support channels include phone, WhatsApp, and a Contact page — kept consistent across surfaces

## Brand personality & voice

- Not yet explicitly defined; default to clean, professional, production-quality presentation

## Visual design & UX direction

- Vite + React + JSX + Tailwind CSS
- Icons from `lucide-react`
- Toast notifications via `react-hot-toast` (do not reintroduce `react-toastify`)
- Product cards include review forms and star-rating UI
- Auth UI patterns: sign-in modal with inline "Forgot password?" link; dedicated "Set New Password" reset page with confirmation field and friendly errors for expired/invalid links
- Avatar UX: camera badge on the avatar circle opens upload (works even when not editing profile); error toasts; empty state shows the user's initial instead of a broken-image icon
- Avatar crop flow: "Frame Your Picture" modal with circular frame, drag to reposition + zoom slider, "Use This Photo" confirms, Cancel backs out; canvas-based, no extra libraries
- Upload feedback: avatar circle pulses gently during upload
- FAQ support card: call button displays the real support number ("Call +254 787 943 878"), tel: dial on mobile; matches WhatsApp/Contact details
- Target: production-worthy, non-cookie-cutter UI

## Decisions, constraints & rationale

- Do not install extra UI/icon/theme packages unless explicitly requested — avatar cropper built with native canvas APIs
- Cropper exports a uniform square image centered on the framed area; pre-upload file limit raised to 8 MB; export normalizes to a web-friendly size
- Cropper input reset (clearing file input value) so re-picking the same file reopens the cropper; crop frame container uses `relative` positioning for correct absolute centering
- Server-only secrets (Stripe secret key, SMTP credentials) belong only in edge functions, never in the browser/static-site container
- Docker Compose has production and development configs; browser container runs nginx serving a static build
- Supabase migrations with RLS: public read for approved reviews, signed-in write for customers, admin-gated publishing
- Avatars: public "avatars" storage bucket — public read, per-user folders; `avatar_url` on `customers`
- Auth flow (completed): password change requires re-authentication; forgot-password uses Supabase built-in email (reset page route registered inside App, not main.tsx); auth store listens to `onAuthStateChange`; helpers distinguish "no profile exists" from DB errors so `initialize` self-heals
- Removed unused deps: `otpauth`, `react-toastify`, associated type defs; deleted orphaned scaffolding files (Supabase config panel, setup wizard/hook, auth-config module, raw `db_cluster.sql`)

## Open questions & assumptions

- Brand color palette, typography, and spacing system not yet specified
- Password reset email customization handled in Supabase dashboard, not in code
- Full product catalog structure and data model beyond `product_reviews` not documented
- Admin interface/approval workflow for reviews: implementation details unclear
- Authentication assumed via Supabase auth
- Deployment target and hosting specifics beyond Docker not confirmed