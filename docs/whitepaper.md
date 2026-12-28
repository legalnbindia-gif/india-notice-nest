# Legal Notice Board — Technical Whitepaper

**Date:** 22 December 2026
**Repo:** https://github.com/legalnbindia-gif/india-notice-nest (branch `master`)
**Product:** Legal Notice Board, operated by Raghavy Foundation
**Canonical domain:** https://www.legalnoticeboard.com
**Purpose of this document:** a complete, honest record of what was built and changed, so an external reviewer can verify it and look for remaining bugs, optimizations or issues.

> No secrets are in this document. Credentials live in `.env` (git-ignored) and, for base admins, hashed in MongoDB.

---

## 1. Context and environment

| Item | Value |
|---|---|
| Framework | TanStack Start (file-based routing, server functions, SSR) on Vite 8, React 19 |
| Language | TypeScript (strict, `exactOptionalPropertyTypes`, `noUncheckedIndexedAccess`, `noPropertyAccessFromIndexSignature`) |
| Styling | Tailwind CSS v4, Radix UI primitives, lucide-react icons |
| Database | MongoDB Atlas (currently the **free tier, M0**) |
| Cache | Upstash Redis (REST API) |
| Images | Cloudinary (signed uploads) |
| Payments | Cashfree Payment Gateway v6 (`x-api-version: 2026-01-01`), live only |
| Hosting | Vercel (Node.js runtime), Windows dev machine (Node v24.20.0) |
| Tests | Vitest + Testing Library (54 tests, 11 files) |
| Domain | www.legalnoticeboard.com |

### Infrastructure constraints that shaped decisions

- **MongoDB M0 free tier**: 512 MB storage, shared RAM, limited connections, no sharding, no dedicated IOPS.
- **Vercel serverless**: many short-lived instances, dynamic egress IPs, no local disk, per-instance memory only.
- **Upstash free tier**: 250 MB data, 10 GB monthly bandwidth, 500K monthly commands.
- **Cashfree**: domain whitelisting required for checkout; IP whitelisting optional (and incompatible with Vercel's dynamic IPs).

---

## 2. How to run and verify

```sh
npm install
npm run dev        # http://localhost:8080 (loads .env via node --env-file-if-exists)
npm test           # 54 tests
npx tsc --noEmit   # type check
npm run build      # production build
```

The import tool for the newspaper data:

```sh
node scripts/import-notices.mjs [--limit N] [--no-translate] [--force] [--dry-run] [--dedupe]
```

The local base-admin seed script (`scripts/seed-base-admins.mjs`) is intentionally **git-ignored** because it contains credentials.

---

## 3. Architecture

```
Browser (React 19, SSR + hydration)
   │
   ├── TanStack Router routes (src/routes)
   │
   └── Server functions (RPC, CSRF-protected)  ──►  src/lib/api/*
                                                        │
                                     ┌──────────────────┼───────────────────┐
                                     ▼                  ▼                   ▼
                                 MongoDB            Upstash Redis       Cashfree / Cloudinary
                              (via Store)          (page cache,          (payments, images)
                                                 rate limits, locks,
                                                 visitor counters)
```

Key patterns:

- **Server functions** (`createServerFn`) are the only client→server surface; modules that wrap them live in `src/lib/api/` so the client never imports server-only code (TanStack import protection enforces a `**/server/**` boundary).
- **Store abstraction** (`src/lib/server/store.ts` over `db.ts`): MongoDB when `MONGODB_URI` is set, an in-memory implementation otherwise. The memory fallback supports a subset of MongoDB query and aggregation semantics so local development behaves like production.
- **Two-tier cache** (`src/lib/server/cache.ts`): process memory first, Upstash Redis second. Memory entries live at most 30 s when Redis is shared, so invalidation from another instance is visible quickly.
- **Sessions in MongoDB** (`src/lib/server/auth.ts`): the cookie holds only an opaque token; the session record is stored in the database so it survives restarts and works across serverless instances.

---

## 4. Data model (MongoDB collections)

| Collection | Purpose | Notable fields |
|---|---|---|
| `users` | Public accounts | `email`, `passwordHash` (scrypt), `name`, `createdAt` |
| `admins` | Admin accounts | `email`, `username`, `name`, `passwordHash`, `role` (`super`/`base`), `status` (`active`/`paused`/`revoked`), `createdAt` |
| `notices` | Notices | `reference`, `ownerUserId`, `category`, `subcategory`, `title`, `body`, `status`, `source` (`newspaper`/`user`), `sourceLanguage`, `translations`, `titleTranslations`, `amount`, `objectionDays`, `publishedAt`, `objectionEndDate`, `reviewedById`, `reviewedByEmail`, `reviewedAt`, `submittedAt`, `updatedAt`, `titleBackground`, `imageUrl` (primary image), `images` (up to 4 URLs) |
| `payments` | Payment attempts | `noticeId`, `userId`, `amount`, `status`, `gateway`, `orderId`, `transactionId`, `refundId`, `refundedAt`, `createdAt` |
| `sessions` | Admin/user sessions | `_id` = token, `kind`, `subjectId`, `expiresAt` (TTL index) |
| `activity` | Audit log | `actor`, `action`, `detail`, `at` (bounded to 500 entries, pruned to 100) |
| `settings` | Site settings | `maintenance`, `maintenanceMessage`, `updatedAt`, `updatedBy` |

### Enumerations

- **Notice status:** `draft`, `pending_payment`, `pending_review`, `approved`, `published`, `revision_requested`, `rejected`
- **Payment status:** `pending`, `success`, `failed`, `refunded`
- **Payment gateway:** `cashfree_prod` (legacy `cashfree_test` records remain readable)
- **Admin role / status:** `super` | `base`; `active` | `paused` | `revoked`

### Indexes

Created idempotently on connection (`src/lib/server/db.ts`):

| Collection | Index |
|---|---|
| notices | `{status: 1, publishedAt: -1}`, `{reference: 1}`, `{ownerUserId: 1, submittedAt: -1}`, `{status: 1, submittedAt: -1}`, `{reviewedById: 1}` |
| users | `{email: 1}` unique |
| admins | `{email: 1}`, `{username: 1}` sparse |
| payments | `{orderId: 1}`, `{noticeId: 1, status: 1}`, `{userId: 1, createdAt: -1}` |
| sessions | `{expiresAt: 1}` TTL, `{subjectId: 1}` |
| activity | `{at: -1}` |

---

## 5. Environment variables (names only)

`MONGODB_URI`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `CASHFREE_TEST_APP_ID`, `CASHFREE_TEST_SECRET_KEY`, `CASHFREE_PROD_APP_ID`, `CASHFREE_PROD_SECRET_KEY`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `PUBLIC_BASE_URL`, `CACHE_ENABLED`, `EMAIL_FROM`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `RESEND_API_KEY`.

---

## 6. Public site features

### 6.1 Registry homepage (`/`)
- Newspaper-style registry layout fed by **live MongoDB data** (the fictional demo generator is disabled on `/`; it remains at `/demo`).
- Initially loads **70 notices**; "Load more" fetches further pages (24 at a time) from the server.
- Filters (state, category, date range, free-text search) run client-side over the loaded rows.
- Language switch with the reader's preference stored in `localStorage`.
- Category/subcategory chips, source icon with disclaimer tooltip, city/state and publication date.
- Cards show at most 400 characters per language plus a **Read more** link to the full notice. Only the notice's primary image is shown on the homepage.

### 6.2 Published notices (`/filings`)
- Server-paginated listing (25 per page, `?page=`), each entry linking to its notice page.
- Public search is intentionally **not** available for now (it used unindexed regex scans; planned for a later/paid phase).

### 6.3 Notice page (`/filings/$noticeId`)
- Notice text shows the first 400 characters with **Read more** to reveal the rest (printing expands automatically; links from homepage cards open expanded). Category and subcategory, source (newspaper disclaimer or "User submitted"), place, publication date, objection deadline.
- Status panel: Draft / Awaiting payment / Under review / Approved · Soon to be added to the registry / Published / Revision requested / Rejected, plus review feedback, last reviewer and last-updated timestamp.
- Language switcher (10 languages; only translated ones enabled), title shown in the selected language when a translation exists.
- **Print** (prints only the notice, with reference and print timestamp) and **Share** (copies the link and shows a toast; opens the native share sheet when available).
- All attached images (up to four) are shown on the notice page, with the primary image first; images are served through Cloudinary transformations (`f_auto,q_auto,w_900`).
- Edge cache header for anonymous visitors.

### 6.4 Post a notice (`/post-a-notice`)
Five-step form: Category → Subcategory → Notice → Your details → Review.
- Category/subcategory pickers, title with **optional background colour** (palette + custom picker, rendered on the notice), state, city, full text, objection period (presets or custom, minimum 1 day, no upper cap), up to four optional images with a user-selectable primary image (first upload is primary by default), publisher details, declaration checkboxes.
- **Save draft** at any step; drafts appear on the profile and can be edited or deleted.
- Completed steps in the progress bar are clickable to go back.
- Fee is a flat server-side amount (images are included); a live-gateway price is shown for real payments. Submissions with images but no valid primary image are rejected server-side.
- Submitting converts a resumed draft/unpaid notice in place (no duplicate records).

### 6.5 Profile (`/profile`)
- Tabs: **My notices** and **Transactions**.
- Desktop: a compact table (reference, notice, status, fee, updated, actions); mobile: cards.
- Filters: status; sorts: newest/oldest/title A–Z/Z–A for notices, newest/oldest for transactions; search boxes; pagination (8 per page).
- Actions: pay with Cashfree, verify a pending gateway payment, edit drafts/unpaid notices, edit & resubmit revision-requested notices, delete drafts/unpaid notices via a confirmation dialog.
- Transactions list shows only payments that were made or are processing (failed attempts are hidden), with gateway labels and a "log out all sessions" style verify flow.
- Stats: published, drafts, approved awaiting registry, awaiting payment, awaiting review, paid.

### 6.6 Blog (`/blog`, `/blog/$slug`)
- Three starter articles about legal notices; linked from the footer.

### 6.7 Legal pages (`/terms`, `/privacy`)
- Raghavy Foundation Terms & Conditions and Privacy Policy rendered from structured data (`src/lib/legal.ts`), covering Artsum, Libraryin and Legal Notice Board, with contact@raghavy.com as the contact.

---

## 7. Notices data pipeline (441 newspaper notices)

- Source: `real_data/ht_delhi_legal_notices.json` (441 notices extracted from Hindustan Times Delhi, 27 Nov – 16 Dec 2026), with 6 photos in `real_data/images/`.
- `scripts/import-notices.mjs`:
  - Maps each item to the notice schema (`_id`/`reference` = source id, e.g. `HT-DEL-20261216-0416`, virtual published notices, `source: "newspaper"`, Delhi edition location).
  - Falls back to `subcategory` (then category) for the **326 items that have no title** in the source.
  - Translates each notice into every language except its source language, using Google's public translate endpoint over plain HTTP (the `free-translate` package was rejected: it is a Nightmare/Electron headless-browser scraper).
  - Translates titles for non-English notices.
  - **Checkpoints per notice**: re-runs fill only missing languages.
  - **Dedupes** exact duplicate texts (`--dedupe` removes copies already stored; the import skips repeats).
  - Upserts: content fields are refreshed, status/published date are only set on insert.
- Images copied to `public/real_data/images/`.
- Final state: 439 unique notices in MongoDB, each with 9 translations (425 English-source) or 10 variants (14 Hindi-source, including English + title translations). 0 translation errors.
- Known source-data limitation: some extracted texts are cut off in the PDF extraction itself (stored verbatim, not recoverable from the provided file).

---

## 8. Review and publication workflow

- **Two-step moderation:** admin approves (`approved`) → notice is shown as "Approved · Soon to be added to the registry" → publication is a separate action (`published`) that fixes the publication date and objection deadline.
- Approval queue (`/admin/approvals`) lists **only `pending_review`** notices. Search by reference/title/publisher.
- Approved page (`/admin/approved`) lists approved notices with fee, paid amount, approver and time; supports per-notice publish, **unapprove** (back to review) and bulk publish ("Add all N to the registry"). Header shows time since the last publication.
- Review rules:
  - Approve requires an **empty** reason.
  - Revision/reject require a reason of **at least 3 characters**.
  - Both are enforced in the UI and on the server.
- **Reject refunds** the successful payment through Cashfree before the notice is marked rejected; a failed refund aborts the rejection.
- Every decision stores the reviewing admin (`reviewedById`, `reviewedByEmail`, `reviewedAt`); the environment super admin is displayed as **"superadmin"**.
- **Concurrency:** each decision takes a short distributed lock (`SET NX PX` in Upstash, Lua compare-and-delete release, process-local fallback), so two admins cannot decide on the same notice at the same time.
- Revision-requested notices can be edited and resubmitted by the owner without a new payment.

---

## 9. Payments (Cashfree v6)

- One provider: **Cashfree live** (production). There is no stub, simulated or test checkout path; missing live keys fail the payment instead of simulating it.
- `startPayment` creates the Cashfree order first, then the payment record (no orphans if the gateway fails).
- Checkout uses the Cashfree v3 JS SDK in `production` mode.
- **Return flow:** `return_url = {PUBLIC_BASE_URL}/profile?verify={orderId}`; the profile verifies the payment automatically on return (and cleans the URL). A manual "I have paid — verify payment" button exists as fallback.
- **Webhook:** `POST /api/cashfree/webhook`, configured at Cashfree as `NOTIFY_URL` (the `notify_url` is sent with each order). It verifies `x-webhook-signature = base64(HMAC-SHA256(timestamp + rawBody, clientSecret))` with the secret of the payment's environment, checks the amount against the stored payment, and is idempotent. Invalid signature → 401; null/non-object JSON → 400; oversized body → 413.
- **Refunds:** `POST /orders/{order_id}/refunds` with `refund_amount`, `refund_id`, `refund_note`; a 409 is treated as already refunded.
- Fees: a flat ₹499 per notice (original ₹999), including up to four attached images. Image uploads have no extra charge. The live gateway charges the current discounted fee.
- Payments are only accepted with a `PUBLIC_BASE_URL` that is a real public origin (Cashfree rejects localhost).
- `PUBLIC_BASE_URL` is currently set to https://www.legalnoticeboard.com.

---

## 10. Auth, sessions, admins and security

### Sessions
- Opaque 32-byte token in an httpOnly, SameSite=Lax cookie (Secure in production, 30-day lifetime).
- Session records in MongoDB (`sessions`), TTL-indexed, pruned on issue; logout revokes the record.
- Passwords hashed with scrypt (`salt:hash`).

### Admin roles
- **Super admin**: the environment admin (`ADMIN_USERNAME`/`ADMIN_PASSWORD`), displayed as "superadmin". Can manage base admins and toggle maintenance mode.
- **Base admins**: MongoDB accounts (hashed passwords) with `active`/`paused`/`revoked` status. Same console access as the super admin otherwise.
- Three base admins were created for the registry team (credentials delivered separately; the seed script is git-ignored).
- The admin console signup path only works when **no admin exists at all** and no environment admin is configured.
- Paused/revoked admins are blocked on every server function and see an explicit message on login and on the console page.
- Revoking an admin deletes their sessions; "Log out all sessions" is available per admin.

### Maintenance mode
- Super-admin toggle on the dashboard. While enabled, visitors get a branded "We'll be with you soon." page with HTTP 503 (plus `Retry-After`), while `/admin` remains reachable. Implemented as request middleware with a 3-second settings cache.

### Rate limiting
- `@upstash/ratelimit` sliding windows: signup 5/min, login 8/min, admin login 5/min, admin signup 3/min, image upload 10/min, webhook 120/min per IP. No-op when Redis is not configured.

### Other measures
- CSRF middleware on server functions.
- Image uploads require login, accept only PNG/JPEG/WebP/GIF data URLs under 5 MB, and a notice accepts at most four images with one designated primary image.
- Redirect parameters only accept same-site paths.
- `/admin` is kept out of public navigation (no link from the footer or auth pages).
- Secrets only in `.env` (git-ignored) and server-only modules under `src/lib/server/`.

---

## 11. Performance and caching work

| Area | Work |
|---|---|
| Public listing | DB-level pagination (`countDocuments` + `find().sort().skip().limit()`) served by the `{status, publishedAt}` index, cached per page/filter with body/translations cut to 400-character previews |
| Homepage | 70 notices initially instead of all 439 (HTML went from ~2.3 MB to ~500 KB before the extra languages); previews and Read more keep long notices compact |
| Cache | Memory-first two-tier cache (30 s memory cap when Redis is shared), 1-hour Redis TTL, prefix invalidation on every notice write; full notice detail pages are not cached, so long bodies never sit in Redis |
| Edge | `Cache-Control: public, s-maxage=60, stale-while-revalidate=300` on anonymous public pages only |
| Images | Cloudinary `f_auto,q_auto,w_*`; lazy loading |
| Dashboard | MongoDB aggregation pipelines instead of loading every notice/payment; 12 parallel indexed counts for the 12-week trend |
| Connections | `maxPoolSize: 10`, `minPoolSize: 0` for serverless |
| Analytics | Visit tracking is fire-and-forget (never adds latency) |
| Mongo client | Cached on `globalThis` so Vite HMR doesn't leak connections |
| Uploads | Deferred until submit/save, so abandoned forms leave no orphaned Cloudinary images |
| Activity log | Bounded at 500 entries (pruned to 100) using `countDocuments` + delete-by-kept-ids |

---

## 12. Admin console

| Page | Purpose |
|---|---|
| `/admin` | Dashboard: totals by status, payments per gateway, category/state/kind breakdowns, 12-week publication trend, upcoming objection deadlines, average submission→publication time, top publishers, last publication time; approved-notices panel; maintenance toggle (super admin) |
| `/admin/approvals` | Pending-review queue + review panel (full body, translations, payment info, decision form) |
| `/admin/approved` | Approved notices awaiting registry publication |
| `/admin/activity` | Paginated audit log (20/page) |
| `/admin/transactions` | Paginated payment history (25/page): date, order, notice, user, gateway, amount, status, refund |
| `/admin/insights` | Visitor statistics (unique visitors/page views today, 7/30 days), registered users, notices, and a 14-day table |
| `/admin/team` | Base admin list with approval counts and status, pause/revoke/restore/log-out-all, create admin (super admin) |

---

## 13. SEO status

Recorded in `roadmap.md` under "SEO (planned, revisit before public launch)". Summary:

- **Not yet done:** published notice pages are still `noindex` and excluded from the sitemap; no canonical tags; per-notice meta descriptions missing; no JSON-LD; demo/utility pages included in the sitemap; sitemap uses the non-www domain; `robots.txt` has no `Sitemap:` line; no `og:image`.
- **Known trade-offs:** index bloat at 1M notices, crawl cost on serverless, privacy/DPDP exposure of personal data, email harvesting, maintenance risk of noindex rules.
- Blog pages exist (index is in the sitemap; individual posts are not yet).

---

## 14. Verification performed

- **Type checking:** `tsc --noEmit` clean.
- **Tests:** 54 Vitest tests across 11 files (cache, sessions, pricing, aggregation fallback, refunds, routing, demo/registry helpers, notice translation, activity retention).
- **Production build:** succeeds.
- **Browser E2E (Playwright, headless Chromium):**
  - signup → login → refresh stays signed in
  - admin login (env super admin and base admins), role restrictions, paused-admin message, restore
  - maintenance page shown to visitors while `/admin` stays reachable, then restored
  - approval decisions, distributed lock conflict, reviewer recorded as "superadmin"
  - unapprove → notice returns to the queue
  - draft save → edit (prefilled) → delete via confirmation dialog
  - unpaid notice edit → payment screen, no free review bypass
  - image upload (Cloudinary, up to 4 per notice), deferred until submit
  - webhook: valid signature → paid; amount mismatch → ignored; `null` body → 400; bad signature → 401
  - rate limiting (6th admin login attempt blocked)
  - homepage pagination, print CSS, Share copies the link
- **Database checks:** dashboard aggregation numbers match direct MongoDB counts; translations counted per notice.

---

## 15. Known issues, limitations and open items

### Still open (from the bug audit)
1. `adminTeam` still loads every notice to count approvals per admin (works, but O(notices)); an aggregation or counter is the planned fix.
2. A paused admin keeps their session cookie until the next request; access is blocked, and "Log out all sessions" lets a super admin end it.
3. Session tokens are stored unhashed in MongoDB (a DB leak would allow session hijacking).
4. The import script refreshes content fields on re-run, which would overwrite manual edits to imported notices.
5. `/home` (demo portal) still uses bundled fictional data.
6. `translateText` always assumes English as the source language.
7. The demo registry's non-bundled languages fall back to the original text.
8. `public/ssitemap.xml` (a hand-edited static sitemap) is served but not linked.
9. No self-service password change for admins.
10. SEO gaps as listed in section 13.

### Deferred optimizations
- Splitting translations into their own collection (would cut list payloads ~76%; deferred because it changes the data model and requires a migration).
- Archiving old notices.
- Sessions in Redis.
- Font subsetting/preloading.
- Reducing the triple text render in registry cards.
- Sharding / read replicas (not available on the MongoDB free tier).

### Hard constraints on the current stack
- MongoDB M0: no sharding, no dedicated IOPS, connection and storage limits.
- Vercel Hobby/free: dynamic egress IPs (Cashfree IP whitelisting can't be used), non-commercial-use licence for Hobby.
- Upstash free tier: 10 GB/month bandwidth is the first limit that a busy site would hit.
- Cashfree checkout requires the serving domain to be whitelisted in the merchant dashboard.

---

## 16. Open questions for a reviewer

1. Is the notice `_id`/reference scheme (`HT-DEL-…`, `LNB-…`) suitable at 1M+ notices? User references are now 60-bit random values with a unique index (see section 17).
2. Should the public list keep full translations (instant language switch) or fetch them per language on demand?
3. Is the two-step approve→publish flow the right final model, or should approval publish immediately for some categories?
4. Should the super admin be fully hidden from base admins in every surface (activity log, reviewer labels) or is the "superadmin" label acceptable?
5. What retention policy should apply to notices, payments and the activity log?
6. Are the legal documents (section 6.7) sufficient for a paid notice-publishing platform, or should counsel review them?

---

## 17. Post-review addendum (22 December 2026)

An external review raised the points below. Each was checked against the code and
either fixed or answered:

| # | Finding | Resolution |
|---|---|---|
| 1 | Drafts publicly readable | Not reproducible: `getNoticeById` returns null unless published/owner/admin, the route throws 404, and the edge cache header only applies to HTTP 200. Verified live: anonymous request for a seeded draft returned 404 with no `Cache-Control`. |
| 2 | 6-digit references collide; index not unique | Fixed: references are now 12 base-32 characters from `crypto.randomBytes` (~60 bits), the `reference` index is unique, and inserts retry once on a duplicate key. |
| 3 | `payments.orderId` not unique | Fixed: unique index with a partial filter on string order ids (no duplicates existed). |
| 4 | Refund and status update not atomic | Improved: the refund id is persisted with status `refund_pending` *before* the gateway call, and retries reuse it (Cashfree is idempotent per refund id). The admin rejection query resumes `refund_pending` payments. A Cashfree order whose DB write fails can still be orphaned; it takes no money and is documented here. |
| 5 | Rate limiting fails open without Redis | Fixed: process-local sliding-window fallback, so auth endpoints fail closed per instance (with a startup warning). |
| 6 | Password rotation doesn't revoke sessions | Fixed: admin sessions store a fingerprint of the credential; a changed env or database password invalidates them on the next request. |
| 7 | Missing security headers / MFA | Headers added: HSTS, `X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, and a production CSP. TOTP MFA is still a follow-up (larger UI + secret-storage change). |
| 8 | Language preference vs SSR | Already handled: the preference is applied in `useEffect` after mount, so there is no hydration mismatch; only a brief default-language flash. |
| 9 | Homepage filters only loaded rows | UI now states: “Filters apply to the notices loaded so far. Choose ‘Load more notices’ to search further.” Server-side filtering is the planned follow-up. |
| 10 | Memory store is a subset | Documented in `db.ts`: supported stages are `$match`, `$sort`, `$limit`, `$count`, `$project`, `$group` with `$sum`/`$avg`; anything else throws. |
| 11 | Email uniqueness case-sensitive | Already normalized: `createUser`, `createAdmin` and the lookups lowercase the email. |
| 12 | Session TTL lag | Already handled: `currentSessionId` checks `expiresAt` on every request; the TTL index is only cleanup. |
| 13 | `ssitemap.xml` typo, non-www sitemap | Fixed: the typo'd file is deleted, the sitemap uses `https://www.legalnoticeboard.com`, `robots.txt` advertises it, and every page renders a canonical link. |
| 14 | Published pages noindex | Fixed per status: published notice pages are `index,follow` (others `noindex`), and listing pages beyond page 1 are `noindex,follow`. Notice pages are still excluded from the sitemap. |
| 18 | Webhook rate limit can drop events | Fixed: the IP rate limit was removed from the webhook; the signature check is the authentication. |
| 19 | No payment reconciliation | Added: an admin “Reconcile pending payments” action re-checks stale pending Cashfree payments against the gateway. |

---

*Every claim in this document maps to the repository at the `master` branch. Corrections and further findings are welcome.*
