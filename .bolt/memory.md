# Project memory

## Product intent & audience

- Public legal/property notice board ("registry" style): users publish formal notices; readers browse in English/Hindi/Kannada.
- Core flows: signup/login → post a notice (4-step form) → pay fee → admin approval → publish. Notices cost a flat ₹499 (original ₹999), including up to 4 images with one primary image (homepage shows only the primary; all images appear on the notice page).
- Profile pages: private user profile with own notice history, payment history, and per-notice actions; public publisher profiles showing published notices and contact email.
- Admin area: real approval queue (approve / request revision / reject with reason) plus a rich metrics dashboard (counts, revenue, payment success rate, category/state breakdowns, publication trends, objection deadlines, correction/retraction counts, submission-to-publication time, top publishers, admin activity).

## Brand personality & voice

- Formal, trustworthy, civic/legal tone; clear and explicit about user-facing consequences (e.g., email visibility, immutability).
- Friendly, guided microcopy for auth and submission flows.

## Visual design & UX direction

- Framework: TanStack Start (React 19 + Vite, file-based routes) — user said "Next.js" but codebase is TanStack Start; backend lives in the app's own server layer.
- Auth pages (login/signup): no footer, redesigned centered card layout, clear headings, visible error messages, cross-links between login/signup, redirect back to originating page.
- Notice review step: prominent immutability warning; explicit consent statement that login email becomes public contact for that notice.
- Objection/claims period picker must surface the computed end date (publication date + N days) in plain language.
- Notice pages: language tabs (Original/English/Hindi/Kannada); graceful "translation unavailable" fallback.
- Three-dot menu on published notices in profile: "Edit with a new notice" / "Retract with a new notice" — creates a new linked notice; old notice ID shown as an `<a href>` link (text = notice id).
- Clickable publisher name on notices → public profile.

## Decisions, constraints & rationale

- Database: MongoDB (user supplies URI via env). Until wired, app runs on in-browser demo data (`management-demo.ts`, `registry-demo.ts`).
- Up to 4 images upload to Cloudinary via env vars the user adds; the first uploaded image is primary by default and can be changed; image uploads are free.
- Auto-translation on save via a free translation service, server-side, storing translations with the notice; failure must not block publishing.
- Payments: gateway test/sandbox mode only, no real money; notices must be paid before admin approval; record all attempts for transaction history. Payment gateway doc was not received — pending clarification (page hints Cashfree; alternatives Razorpay/Stripe).
- Admin access: designate first admin via an env-provided admin email (question pending).
- Immutability: published notices never edited or deleted; corrections/retractions are new linked notices that re-enter approval and payment.
- Privacy enforced server-side: users with zero published notices have no public profile and email never exposed; publishers' emails shown only via explicit submission-time consent; optional public postal address.
- Auth: real email+password accounts with secure storage (no plaintext), persistent sessions. Never store or echo any credentials/tokens in memory.

## Open questions & assumptions

- Which payment gateway the (missing) doc targets: Cashfree vs Razorpay vs Stripe?
- Whether Hindi + Kannada suffice for auto-translation or more languages are needed.
- Confirmation that env-based admin email is the preferred admin bootstrap mechanism.
- Assumption: legacy demo admin pages (`/admin`, `/admin/approvals`) to be replaced with real Mongo-backed ones.