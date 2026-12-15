# Project memory

## Product intent & audience

- Bakery e-commerce platform: product cards, star ratings, customer reviews; reviews require admin approval before public display
- Contact details span multiple surfaces and must stay consistent: main support number **(+254) 787 943 878** and email **hello@artisanbakery.com** (used on FAQ card, Contact page, header, footer)
- Contact page has departmental emails: hello@, orders@, events@artisanbakery.com; phone lines labeled Main, Catering, Events (all the same number)
- Customer accounts with profile editing, avatar upload (crop-and-frame via `customers.avatar_url`), self-service password management
- Stripe payments; Supabase backend (auth, DB, storage, edge functions)
- Support channels: phone (tel: dial on mobile), WhatsApp, Contact page

## Brand personality & voice

- Clean, professional, production-quality presentation (not explicitly defined)

## Visual design & UX direction

- Vite + React + JSX + Tailwind CSS; icons from `lucide-react`
- Toasts via `react-hot-toast` (do not reintroduce `react-toastify`)
- Auth UI: sign-in modal with inline "Forgot password?" link; dedicated "Set New Password" reset page with confirmation field and friendly expired/invalid-link errors
- Avatar UX: camera badge opens upload anytime; "Frame Your Picture" modal (circular frame, drag + zoom slider, "Use This Photo"/Cancel), canvas-based, no extra libraries; pulse during upload; initial-letter empty state
- Phone displays use clean format "(+254) 787 943 878"; avoid placeholder/fake numbers like "(555) 123-BAKE" — flagged stale placeholders on home hours card, Catering page, and Returns page pending user confirmation

## Decisions, constraints & rationale

- No extra UI/icon/theme packages unless requested; avatar cropper built with native canvas APIs
- Cropper exports uniform square web-friendly image; 8 MB pre-upload limit; file input cleared so re-picking same file reopens cropper; crop frame container uses `relative` positioning
- Server-only secrets (Stripe secret key, SMTP) live only in edge functions, never in browser/static container
- Docker Compose with production/development configs; browser container is nginx serving static build
- Supabase migrations with RLS: public read for approved reviews, signed-in write for customers, admin-gated publishing; public "avatars" storage bucket with per-user folders
- Auth: password change requires re-authentication; forgot-password uses Supabase built-in email (reset route registered inside App, not main.tsx); auth store listens to `onAuthStateChange`; profile helpers distinguish "no profile exists" from DB errors so `initialize` self-heals
- Removed unused deps (`otpauth`, `react-toastify`, type defs) and orphaned scaffolding files

## Open questions & assumptions

- Pending user confirmation: update stale "(555) 123-BAKE" placeholders on home hours card, Catering page, and Returns page to the real number
- Brand palette, typography, spacing system unspecified
- Full product catalog data model beyond `product_reviews` not documented
- Admin review-approval workflow implementation unclear
- Password reset email customization handled in Supabase dashboard
- Deployment target beyond Docker not confirmed