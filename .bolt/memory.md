# Project memory

## Product intent & audience

- Bakery e-commerce platform: product cards, star ratings, customer reviews; reviews require admin approval before public display
- Contact details span multiple surfaces and must stay consistent: main support number **(+254) 787 943 878** and email **hello@artisanbakery.com** (FAQ card, Contact page, header, footer); departmental emails hello@/orders@/events@artisanbakery.com
- Customer accounts with profile editing, avatar upload (crop-and-frame via `customers.avatar_url`), self-service password management
- Stripe payments; Supabase backend (auth, DB, storage, edge functions)
- Support channels: phone (tel: dial on mobile), WhatsApp, Contact page

## Brand personality & voice

- Clean, professional, production-quality presentation (not explicitly defined)

## Visual design & UX direction

- Vite + React + JSX + Tailwind CSS; icons from `lucide-react`
- Toasts via `react-hot-toast` (do not reintroduce `react-toastify`)
- Auth UI: sign-in modal with inline "Forgot password?" link; dedicated "Set New Password" reset page with confirmation field and friendly expired/invalid-link errors
- Avatar UX: camera badge opens upload anytime; "Frame Your Picture" modal (circular frame, drag + zoom slider), canvas-based, pulse during upload, initial-letter empty state
- Phone displays use "(+254) 787 943 878"; avoid placeholder/fake numbers like "(555) 123-BAKE"

## Decisions, constraints & rationale

- No extra UI/icon/theme packages unless requested; avatar cropper built with native canvas APIs (square export, 8 MB limit, file input cleared for re-pick)
- Server-only secrets (Stripe secret key, SMTP) live only in edge functions, never in browser/static container
- Docker Compose with production/development configs; browser container is nginx serving static build
- Supabase migrations with RLS: public read for approved reviews, signed-in write for customers, admin-gated publishing; public "avatars" storage bucket with per-user folders
- Auth: password change requires re-authentication; forgot-password uses Supabase built-in email (reset route registered inside App, not main.tsx); auth store listens to `onAuthStateChange`; profile helpers distinguish "no profile exists" from DB errors so `initialize` self-heals
- Removed unused deps (`otpauth`, `react-toastify`, type defs) and orphaned scaffolding files

## Open questions & assumptions

### Gap audit findings (2025, awaiting fixes)
- **Checkout broken**: "Complete Order" button on payment step unwired; card fields decorative; an alternate working checkout flow exists but is used by no page; checkout page keeps its own empty cart instead of the shared cart
- **Contact/catering/careers form submissions discarded** — success shown but no DB table for messages
- **Reviews stuck pending**: no admin approval screen; DB testimonials also never displayed
- **Menu page hard-coded** (12 items in a file); admin product writes never reach customers; home specials and testimonials also hard-coded despite DB data
- **No order status management**: live tracking view exists, but no admin tool to progress orders; admin dashboard stats (orders, revenue, low-stock, recent orders) are hard-coded placeholders
- **Payments mock by default**: no Stripe keys; with keys, some code points at a nonexistent backend — decision needed (real Stripe vs. honest "pay on pickup")
- No newsletter unsubscribe; inventory and analytics admin tools built but unlinked; subscriber admin list shows fake sample data on read failure (masks errors)
- Hygiene: dead code file duplicating loading setup; env template contains real-looking project URL/key (replace with placeholders); DB type defs missing `product_reviews` table; Profile admin button checks wrong field (never shows); home hours card address ("Downtown District") mismatches Contact page (Syokimau, Nairobi)

### Priorities suggested
1. Wire real checkout (cart + payment + confirmation) → 2. Persist contact/catering/careers messages → 3. Connect menu/specials/testimonials to DB → 4. Admin review approval + order status management → 5. Stripe decision + hygiene cleanup

### Other pending
- Stale "(555) 123-BAKE" placeholders on home hours card, Catering page, Returns page still pending user confirmation
- Brand palette, typography, spacing system unspecified
- Full product catalog data model beyond `product_reviews` not documented
- Password reset email customization handled in Supabase dashboard
- Deployment target beyond Docker not confirmed