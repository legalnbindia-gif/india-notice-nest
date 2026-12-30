# Legal Notice Board

- **Canonical domain:** <https://www.legalnoticeboard.com>
- **Repository:** <https://github.com/legalnbindia-gif/india-notice-nest> (`master`)
- **Operated by:** Raghavy Foundation
- **Status:** implementation handbook, current as of 28 December 2026

Legal Notice Board is a permanent, searchable public record of legal and public notices in India. It is a **complement to newspaper publication, not a substitute for it**. Where a statute requires a newspaper notice, the newspaper remains the legally recognised route; the registry keeps a stable online record alongside it.

This README is the **canonical project handbook**. It records the product, routing, identifier, payment, image, translation, security, and MongoDB decisions that the code implements. If another document disagrees, trust the current code and this README first. See [Documentation reconciliation](#10-documentation-reconciliation) for the status of `docs/whitepaper.md`.

---

## 1. Product decisions

These are intentional product rules, not incidental implementation details.

### 1.1 Newspaper publication is the legal route; the registry is the permanent record

- The site must never claim to replace a legally required newspaper publication.
- The About page explains the "complement, not substitute" position explicitly.
- Corrections and retractions are **new linked notices** pointing at the original through `previousNoticeId`. The original remains on the record unchanged.
- Published notice content cannot be edited or deleted. Editing is allowed only while a notice is a draft, awaiting payment, or returned for revision.
- User-submitted corrections and retractions can only be created from a published parent notice owned by the same user.

### 1.2 Pricing is a flat ₹499, shown beside a struck-through ₹999

- `NOTICE_FEE = 499` is the **only amount charged live** for a notice.
- `NOTICE_ORIGINAL_FEE = 999` is a **display-only** original price, rendered struck through next to the current price by `Price`.
- Up to **four images** are included free. Image add-on fees, image fee constants, and "price with image" totals are removed. Do not mention paid image pricing in UI copy, docs, or tests.
- `NOTICE_PRICE_INR` exists only as an alias of `NOTICE_FEE` for demo/read-model compatibility.
- Pending-payment notices with old amounts (for example ₹100/₹300 from earlier builds) are normalised to ₹499 when edited/saved or when payment starts. Historical successful payments keep their recorded amount.
- The profile shows the current ₹499 fee for a pending-payment notice while preserving actual historical paid amounts for completed transactions.
- **No mock or simulated payment mode exists in the live flow.** New orders always use Cashfree production. Old `cashfree_test` records remain readable only so they can be verified, refunded, or reconciled.

### 1.3 Images: up to four, one primary, homepage uses only the primary

- `MAX_NOTICE_IMAGES = 4` lives in `src/lib/notice-images.ts`.
- A notice may have zero images. If it has one or more images, one must be chosen as the **primary image**.
- The server rejects:
  - more than four images,
  - non-string, empty, non-`http(s)`, oversized (>2048 characters), or duplicate image URLs,
  - images without a primary image,
  - a primary image not contained in the image list,
  - a primary image when there are no images.
- The posting form keeps local files in the browser until submit/save, defaults the first added image to primary, lets the user change the primary image, remove images, and blocks adding more than four.
- Storage keeps `imageUrl` as the primary image for compatibility and `images` as all images including the primary. `orderedNoticeImages` always puts the primary first.
- The homepage (and any compact list/publisher read model) shows **only the primary image** (`notice.imageUrl`).
- The full notice page, review preview, and admin approval queue show **all images**, primary first. The notice page labels the primary image when there are multiple images.
- Legacy notices with only `imageUrl` are normalised at read time to `[imageUrl]` with the same primary; no data migration is required.
- Image upload accepts PNG, JPEG, WebP, or GIF data URLs under 5 MB, is rate-limited to 10 uploads/minute per user, and stores the resulting Cloudinary URL in MongoDB. If Cloudinary is not configured, an image upload fails with a clear message; an image-free notice still saves.

### 1.4 Source credit and disclaimers

- **Newspaper-sourced notices** (`source: "newspaper"`) keep the newspaper disclaimer, defined as `SOURCE_DISCLAIMER` in `src/lib/registry-demo.ts`, shown from the newspaper icon tooltip on cards and in the notice page's Source field.
- **User-submitted notices** show a permanently underlined **“Submitted by {publisher name}”** link to `/publishers/$publisherId`. The underline is not hover-only, and the full notice page also links the publisher profile and shows a `mailto:` contact email when public.
- Publisher profile links use the user's internal `usr_...` ID as the route parameter; the visible name is the notice's `publisherName`.

### 1.5 Languages and the immutable original

- The registry offers **ten reading languages**: English, Hindi, Marathi, Urdu, Telugu, Gujarati, Bengali, Kannada, Punjabi, and Tamil (`en, hi, mr, ur, te, gu, bn, kn, pa, ta`).
- The original notice copy is immutable. Translations never replace the original and the original governs if they differ.
- Demo notices on `RegistryHome` use **bundled reference copy**, never a live translation service. `NoticeTranslation` swaps the displayed language inline; on translated views, hovering or clicking "Translate" reveals the original text. The component resets when the reader changes language so a temporary inline view never overrides the new reader selection. `RegistryHome` stores only the reader's language preference in `localStorage` under `lnb-notice-language`.
- A real notice page renders **all ten language buttons** from `TRANSLATION_LANGUAGES`, including the original language. A language is enabled when the notice is in that language or a stored translation exists; unavailable buttons stay visible but disabled. The original language defaults to `en`.
- Runtime translation for submitted notices is best-effort and runs server-side after payment succeeds (and after a revision is resubmitted), from English into the other nine languages using MyMemory. Failure never blocks payment, review, or publication; `translationsError` is stored and shown if a translation is unavailable. Each request sends at most 4,500 characters.
- The bulk newspaper importer (`scripts/import-notices.mjs`) uses a separate Google translate endpoint and checkpoints translations per notice. It sets `sourceLanguage` to `hi` or `en` from the source data. Every imported notice gets body translations in `translations` and title translations in `titleTranslations` for all nine other languages, so every notice is readable in all ten languages; the original stays in `body` and `title`. The importer accepts an optional JSON file path (an array or `{ notices: [...] }`), defaulting to the HT Delhi file.

### 1.6 Profiles, privacy, and visibility

- A visitor can view a notice page only if it is `published`, or if the visitor is the owner or an admin. The same visibility rule applies to lookup by internal ID or public reference.
- Public contact email on a notice is the submitting user's login email. It is visible publicly only when the notice is published; owners and admins see it for their own/admin views.
- A public publisher profile exists **only if the user has at least one published notice** (unless the viewer is the user or an admin). With zero published notices the profile returns not found and the email is not exposed.
- The public notice payload hides the private phone number and only exposes `publicAddress` once the notice is published. The phone is returned only to the owner when loading an editable notice for editing.
- Logged-out visitors on a notice page must not see "My profile", the management preview navigation, or admin chrome. `ManagementLayout` only renders that navigation when a user or admin session exists.
- Registered users see only their own account view on `/profile`: private notices, drafts, payments, and per-notice actions.

### 1.7 Admin is a secret path

- `/admin` is not linked from public navigation, the footer, sitemap, or metadata; admin routes are `noindex` and excluded from the sitemap.
- There are two admin roles:
  - **Super admin** — the environment admin (`ADMIN_USERNAME`/`ADMIN_PASSWORD`, internal ID `env-admin`) or a database admin whose `role` is `"super"` (missing role is treated as super for legacy admins). The environment super admin is always labelled **`superadmin`** in the UI; its real login username is never sent to clients and is redacted from activity log output. Only the super admin can create/manage base admins, change base-admin status, clear admin sessions, or toggle maintenance mode.
  - **Base admin** — database admin with `role: "base"`. Base admins can use the review/dashboard tools but must never see the super admin in the team list, approval counts, or activity log. Base-admin documents are normalised with `email = <username>@admin.local` and login by username (legacy email login still works).
- Admin notices/actions use short-lived record locks so two admins cannot decide the same notice simultaneously.
- The first-admin signup path (`/admin/login?first=1`) only works when there is no database admin and no environment admin configured.

### 1.8 The Notice Journal

- The blog is presented as **The Notice Journal** at `/blog` (and `/blog/$slug`).
- The listing deliberately has **no filters, sort control, search box, counts, theme toggle, navigation buttons, or hero**. It shows only the journal masthead (Legal Notice Board branding + "Post a notice" call to action with the ₹499/₹999 price) and the card grid, then the shared `SiteFooter`.
- `JOURNAL_ENTRIES` contains **20 canonical guides** in `src/lib/journal.ts`/`src/lib/journal-meta.ts`; the listing sorts newest first and gives the lead treatment to guide #1.
- Three legacy short posts remain in `src/lib/blog.ts` (23 `BLOG_POSTS` total). They are not listed on `/blog`, but direct `/blog/$slug` URLs still resolve; they have no numbered meta, category defaults to `registry`, and they get no related/prev-next links.
- Article pages use the journal masthead and shared footer, and include article navigation/related guides only for canonical entries.

### 1.9 About page promises

- The About page frames the registry as a complement to newspapers, not a substitute.
- It shows a live published-notice count through the cache layer (`publicStats`, Redis when configured, 60-second TTL, invalidated on notice writes) rather than a hard-coded number.
- It names the full set of ten languages in prose.
- Unknown launch/operator details use yellow `[square-bracket]` placeholders (`<mark><Slot>…</Slot></mark>`) so they cannot ship unnoticed. Current placeholders include launch month, export policy, archival/continuity arrangement, foundation registration type/number/address, reviewer names and enrolment numbers, review standard, phone, and response time. These must be filled before launch.

### 1.10 No public registry count on the homepage

- `/` deliberately does not expose the registry size, not even in the hydration payload for its initial loader. The About page is where the live published count is shown.
- `/filings` is no longer a listing page. Individual notice pages remain under the legacy `/filings/$noticeId` route, and the homepage links notices using pretty URLs.

---

## 2. Stack and repository map

| Layer | Choice |
| --- | --- |
| Framework | TanStack Start (file-based routes, server functions, SSR) on Vite 8, React 19 |
| Language | TypeScript (strict config with `exactOptionalPropertyTypes`, `noUncheckedIndexedAccess`, `noPropertyAccessFromIndexSignature`) |
| Styling / UI | Tailwind CSS v4, Radix UI primitives, lucide-react, `sonner` toasts |
| Database | MongoDB Atlas (`mongodb` driver); in-memory Mongo-like fallback when `MONGODB_URI` is absent |
| Cache / shared state | Upstash Redis over REST (also used for rate limits, locks, visit analytics); process-memory fallback |
| Images | Cloudinary signed server-side upload; legacy newspaper images served from `public/real_data/` |
| Payments | Cashfree Payment Gateway API v6 (`2026-01-01`), production orders only |
| Email | Best-effort transactional email: Titan SMTP preferred, generic SMTP fallback, then Resend HTTP API |
| Deployment config | Lovable TanStack/Vite config (`@lovable.dev/vite-tanstack-config`), SSR server entry `src/server.ts` |

### 2.1 Important files and folders

```text
src/
  routes/                    TanStack file-based routes (pages + API routes)
    admin.tsx                Admin dashboard layout + overview
    admin_.*.tsx             Admin subpages: activity, approvals, approved,
                             insights, login, team, transactions, users
    filings.$noticeId.tsx    Legacy-compatible full notice page (DB notice)
    $username.$noticeId.tsx  Pretty full notice page (publisher slug + reference/id)
    filings.index.tsx        Redirects /filings/ to /
    registry.$noticeId.tsx   Redirects to /filings/$noticeId
    notices.$noticeId.tsx    Legacy sample-fixture notice page (static NOTICES data)
    blogs.tsx                Redirects to /blog
    api.cashfree.webhook.ts  Cashfree webhook handler
    sitemap[.]xml.ts         Dynamic sitemap from route staticData + blog posts
    index.tsx                Public registry homepage
    advanced-search.tsx      Advanced search form, submits query params to /
  components/site/           Public and management UI (RegistryHome, FilingNotice,
                             ManagementLayout, SiteFooter, NoticeTranslation, journal/)
  components/ui/             shadcn/Radix primitives
  lib/
    api/                     Server functions (authFns, noticesFns, cloudinaryFns)
    server/                  Server-only: db, dbTypes, store, auth, guards, cache,
                             redis, payments, cashfree, email, ratelimit, lock,
                             settings, translate, visits
    notices.ts               Categories, states, publisher types, legacy sample fixtures
    registry-demo.ts         Demo notices, bundled copy, registry search helpers
    journal.ts / journal-meta.ts / blog.ts / journal-art.ts  Notice Journal data
    notice-images.ts         Max-4 image rules, validation, primary-first ordering
    notice-preview.ts        400-character preview truncation
    post-notice.ts           Zod schemas for the five-step posting form
    util.ts                  Fees, IST helpers, reference generation, languages, ID helper
    legal.ts                 Terms & Conditions / Privacy Policy copy
  test/                      Vitest suites (15 files, 71 tests at last verification)
  start.ts                   Middleware: security headers, maintenance, errors, CSRF,
                             cache headers, visit counting
  server.ts                  SSR error normalisation wrapper
scripts/
  import-notices.mjs         Bulk newspaper notice importer (MongoDB write)
  seed-base-admins.mjs       LOCAL ONLY, git-ignored; never commit
docs/whitepaper.md           Dated technical snapshot (see reconciliation below)
```

### 2.2 File and naming conventions

- **Routes** are files under `src/routes/`, using TanStack Router conventions: `index.tsx`, `$param` for a dynamic segment, `admin_.*.tsx` for admin pages that sit outside the `/admin` layout route, and `[.]` to escape a dot in a filename (`sitemap[.]xml.ts`).
- `src/routes/routeTree.gen.ts` is generated; do not edit it by hand. There is no `src/pages/`, Next.js `_app` route, or `app/layout.tsx`.
- **Server-only modules** live in `src/lib/server/` and must never be imported into browser code (they read secrets). Client-callable server functions live in `src/lib/api/*Fns.ts` and use `createServerFn`.
- **Pure domain helpers** shared by UI/server/tests live directly in `src/lib/`.
- **UI components** are under `src/components/site/` (product UI) and `src/components/ui/` (Radix primitives).
- Uploaded images are stored by Cloudinary; MongoDB stores their URLs. Only sample/imported newspaper images live in `public/real_data/images/`.
- Tests live in `src/test/*.test.ts(x)`.

---

## 3. URLs, redirects, and page behaviour

### 3.1 Route map

| URL | Purpose / behaviour |
| --- | --- |
| `/` | Public registry homepage. Loads first 70 published notices as compact previews, renders in batches of 12, and fetches older notices in pages of 24 on "Load more". Filters/search apply to loaded rows. |
| `/advanced-search` | Advanced search form for all-words, exact-phrase, any-words, none-of, notice ID, state, city, category, subcategory, source, and publication date range. Submits query params to `/`. |
| `/{publisher-slug}/{reference-or-id}` | Pretty full notice page. First segment is cosmetic (`publisherSlug(publisherName)`); the route loader looks up only the second segment via `getNoticeById`, which accepts internal `_id` or public `reference`. |
| `/filings/$noticeId` | Legacy-compatible full notice page. Loads a DB notice by internal `_id` or `reference` via `getNoticeById`. Used by email links and profile links. |
| `/filings` and `/filings/` | Redirect to `/` (the listing was removed). |
| `/registry/$noticeId` | Redirects to `/filings/$noticeId`. |
| `/notices/$noticeId` | Static sample-fixture notice page backed by `src/lib/notices.ts` (e.g. legacy `LNB-2026-004812` demo data), separate from live DB notices. Excluded from the sitemap. |
| `/publishers/$publisherId` | Public publisher profile. Only exists when the user has at least one published notice (or viewer is self/admin). Lists published notices with compact previews and contact email. |
| `/post-a-notice` | Five-step posting form: Category → Subcategory → Notice → Your details → Review. Accepts `?draft=<noticeId>` to resume an editable draft. |
| `/login`, `/signup` | Auth pages. Accept a same-site `redirect` path (must start with `/` and not `//`); default destination is `/profile`. |
| `/profile` | Private account view: own notices, tabs for notices/transactions, drafts, payment state, per-notice actions, private transaction history. Requires a user session. |
| `/about` | Product explanation, live published count, ten languages, legal-position copy, placeholders for unpublished operator facts. |
| `/blog` | The Notice Journal listing (20 canonical guides, no filters/search/sort/counts/theme toggle/nav/hero). Masthead + "Post a notice" CTA + shared footer. |
| `/blog/$slug` | Journal article. Canonical guides get related/prev-next; legacy short posts still resolve directly. |
| `/blogs` | Redirects to `/blog` (common plural misspelling). |
| `/terms`, `/privacy` | Raghavy Foundation legal pages from `src/lib/legal.ts`. |
| `/admin` | Secret admin dashboard. Requires admin session; overview metrics, maintenance controls. |
| `/admin/login` | Admin sign-in; `?first=1` enables first-admin creation only when no admin exists. |
| `/admin/approvals` | Review queue with all images, approve / request revision / reject with reason. |
| `/admin/approved` | Approved-but-not-published notices; publish one or all approved notices, unapprove. |
| `/admin/activity` | Paginated activity log (20/page) with super-admin username redaction. |
| `/admin/transactions` | Payment attempts/history (25/page), reconcile stale pending payments, send payment reminders. |
| `/admin/users` | Registered users (25/page) with search and notice counts; user detail view includes drafts and payments. |
| `/admin/insights` | Traffic, user, and notice analytics; Redis visitor counters plus account/notice stats. |
| `/admin/team` | Admin team page; super-only management controls; base admins never see the super admin. |
| `/api/cashfree/webhook` | POST webhook for Cashfree payment events; HMAC-SHA256 signature check; max 1 MB payload. |
| `/sitemap.xml` | Dynamic sitemap from route `staticData.sitemap` + all `BLOG_POSTS`; individual notices excluded. |

There is no `/home` or `/demo` route. The live public registry is `/`.

### 3.2 Homepage search and filters

- Search/filter query parameters are defined in `SEARCH_KEYS` and parsed by `parseRegistrySearch`: `q, state, category, period, from, to, all, exact, any, none, subcategory, source, city, id`.
- `/advanced-search` builds these params and navigates to `/`. A filtered homepage view is therefore shareable through its URL; the homepage initialises its controls from those params.
- The legacy static fixture helpers in `src/lib/notices.ts` still expose `parseNoticeFilters` for `NOTICES`/`filterNotices` tests; live registry parsing uses `parseRegistrySearch`.
- Filtering on `/` happens client-side over the notices loaded so far. The UI states that filters apply to loaded notices and prompts "Load more notices" to search further. The "Clear filters" control resets local state and calls `history.replaceState` to drop query params.
- Publication dates are interpreted in IST (Asia/Kolkata). Demo `daysAgo` notices use the IST day key; the page refreshes the day key at IST midnight and on tab visibility change.
- Homepage notices render at most **400 characters** per language in the card preview (`NOTICE_PREVIEW_CHARS = 400`) with a "Read more" link to the full page (`?read=1` expands the full detail text). Read-more truncation is tracked per language in `previewTruncatedLanguages` so a cached/truncated body is still flagged as truncated even when the translated preview fits.
- The language selector loads the saved `lnb-notice-language` preference from `localStorage` when available; changing it stores only the preference. The registry copy itself is never modified.
- The homepage masthead shows the date in IST, Log in/Sign up links when signed out, or "My profile" only when signed in. No admin link appears publicly.

### 3.3 Full notice page

- `/filings/$noticeId` and `/{publisher-slug}/{reference}` both render `FilingNotice`.
- Loading by `_id` or `reference` follows the visibility rule in [1.6](#16-profiles-privacy-and-visibility). Full notice details are read directly, not cached in Redis.
- The page shows the reference, kind, title (with optional title background and readable text colour), status panel, Print/Share buttons, all ten language buttons, the primary/all images, linked correction/retraction parent, publisher (profile link for user notices; publication name for newspaper ones), contact email, category/subcategory, source disclaimer or "User submitted", place, publication date, objection deadline, and the immutability note.
- `?read=1` starts the body expanded; otherwise the body uses the same 400-character preview with Read more. Printing always expands the body and adds a print-only reference + IST print timestamp.
- Published notice pages emit `index,follow`; non-published pages emit `noindex`. Published status is the only state eligible for search indexing.

### 3.4 Admin route behaviour

- Admin pages check `getCurrentAdmin` in their loaders and redirect to `/admin/login` when signed out.
- Approve/reject/revision/publish/unapprove/publish-all decisions use the store lock `notice:<id>` with a 15-second TTL (Upstash when configured, process-local otherwise). Concurrent admins receive a "try again" error instead of racing.
- Rejecting a paid notice attempts a Cashfree refund before marking the notice rejected. If refund creation fails, the notice is not marked rejected (money is not stranded); a prior `refund_pending` record is resumed with the same refund ID.
- "Reconcile payments" checks pending production payments older than 10 minutes (max 50 at a time) against Cashfree. "Send payment reminders" emails unsettled production payments older than 48 hours (max 25, one reminder per payment via `reminderSentAt`).

---

## 4. Identifiers and naming conventions

### 4.1 Public notice references

User-submitted notices use a human-readable public reference generated by `referenceGenerate`:

```text
LNB-{city}-{yyyymmdd}-{username}-{last 6 digits of phone}
```

Details:

- `{city}` and `{username}` are slugified with `slugifySegment`: NFKD normalise, strip combining marks, lowercase, replace runs of non-`[a-z0-9]` with `-`, trim leading/trailing `-`. Fallbacks are `india` for city and `user` for username if the value produces an empty slug.
- `{yyyymmdd}` is the **IST submission date** (UTC+5:30), using `istDateKey(date).replace(/-/g, "")`.
- `{username}` in the reference is built from the notice's `publisherName`, not the login email.
- `{last 6 digits of phone}` uses the digits of the phone field (non-digits stripped), takes the last six, and left-pads with `0` to six digits if shorter.
- If two notices collide on the same base reference, `uniqueReference` tries `-2` through `-20`, then falls back to `-{Date.now().toString(36)}`. `insertNotice` also retries on MongoDB duplicate-key (`11000`) errors by appending `-2`, `-3`, … up to attempt 20. The `reference` field has a unique index.
- A new notice or saved draft uses the current time (`new Date()`) for its initial reference.
- Resuming and submitting a draft/unpaid notice **recomputes the reference** using the draft's original `submittedAt` date and the final city/publisher/phone fields, excluding its own ID from the collision check. The internal `_id` never changes.
- A notice returned for revision keeps its existing reference and internal `_id`.
- A linked correction/retraction is a new notice using the parent notice's city/publisher/phone and the current time, with a new reference and `previousNoticeId` pointing to the parent's internal `_id`.
- The newspaper importer sets both `_id` and `reference` to the source item's ID (for example `HT-DEL-…`); no `LNB-` reference is generated for imported notices.
- The sample/demo fixtures use the legacy format `LNB-2026-XXXXXX` (for example `LNB-2026-004812`); those IDs belong to static fixture/demo data, not new user notices.

### 4.2 Internal document IDs

`newId(prefix)` produces `${prefix}_${Date.now().toString(36)}${random base36 suffix}`. The first MongoDB admin created from the legacy first-run flow also uses `newId("adm")`; base admins created from the team page use `adm_` + the first 16 hex characters of a UUID.

| Prefix / value | Document / use |
| --- | --- |
| `usr_...` | `users._id` |
| `adm_...` | `admins._id` (database admins; base admins created via team page use 16 UUID hex chars after `adm_`) |
| `env-admin` | Synthetic internal ID for the environment super admin; never stored in `admins` |
| `ntc_...` | `notices._id` |
| `pay_...` | `payments._id` |
| `act_...` | `activity._id` |
| `site` | `settings._id` (single settings document) |
| `order_` + 20 UUID hex chars | Cashfree `orderId` |
| `refund` + 24 UUID hex chars | Cashfree `refundId` |
| 64 hex chars (32 random bytes) | Session token stored as `sessions._id` |
| `HT-DEL-...` | Imported newspaper notice `_id` and `reference` (source ID preserved) |

### 4.3 Public URL ID versus internal ID

- The browser-facing notice reference is `reference`; the database-facing key is `_id`.
- `getNoticeById` first looks up `{_id: input}`, then `{reference: input}`. Either form therefore works on `/filings/$noticeId` and `/{publisher-slug}/{noticeId}`.
- The pretty URL's first segment is generated from the publisher name by `publisherSlug` and is **cosmetic only**; the route does not validate that the slug matches the resolved notice. Lookup relies solely on the second segment.
- Homepage cards link to `/$publisherSlug/$reference`; profile pages and transactional emails use `/filings/$noticeId` with the internal notice ID, which continues to work.
- `/publishers/$publisherId` uses the owner's internal `usr_...` ID.

---

## 5. Notice lifecycle and workflows

### 5.1 Status machine

`NoticeStatus` is one of:

| Status | Meaning | Allowed next steps |
| --- | --- | --- |
| `draft` | Saved but not submitted; no payment due | Edit/save, delete, submit → `pending_payment` |
| `pending_payment` | Submitted; awaiting flat fee payment | Edit/delete while unpaid, pay → `pending_review`, save keeps fee at ₹499 |
| `pending_review` | Paid and in the admin review queue | Admin approve → `approved`; request revision → `revision_requested`; reject → `rejected` (with refund attempt) |
| `approved` | Approved, awaiting addition to the public registry | Admin publish → `published`; admin unapprove → `pending_review` |
| `published` | Live public record; immutable content | No editing/deleting; owner can create linked correction/retraction notices |
| `revision_requested` | Admin requested changes (reason required ≥3 chars) | Owner edits and resubmits → `pending_review` with no new payment; old payment remains; re-translation attempted |
| `rejected` | Admin rejected (reason required ≥3 chars); paid notice refund attempted | Terminal; no owner resubmission |

Other rules:

- Approval requires `pending_review` and an empty reason; publish requires `approved`. Revision/reject require a trimmed reason of at least 3 characters.
- Published notices set `publishedAt = now` and `objectionEndDate = publishedAt + objectionDays` (null when `objectionDays` is 0).
- Publish-all-approved publishes every `approved` notice with one shared timestamp and clears the cache once.
- Unapprove sends an `approved` notice back to `pending_review`.
- Admin decisions record `reviewedById`, reviewer display name (`reviewedByEmail` field — for env admin it is `superadmin`, for base admin their username/email), and `reviewedAt`.
- Every write that affects public content invalidates public read-model caches.

### 5.2 Posting flow and validation (`src/lib/post-notice.ts`)

Five steps: Category, Subcategory, Notice, Your details, Review.

- **Category**: one of the taxonomy categories or `__other` with a custom category of at least 3 characters and under 80 characters.
- **Subcategory**: must belong to the selected category from `src/lib/notice-taxonomy.ts`; a subcategory starting with "Other" requires a custom subcategory of at least 3 characters (max 120). Custom category skips subcategory validation.
- **Notice**: title 10–150 characters; city 2–60; state must be in `INDIAN_STATES`; body 80–5,000 characters; objection period is one of `0, 7, 14, 15, 21, 30` or a custom whole number of at least 1 day. Optional title background colour must be `#rrggbb`.
- **Your details**: publisher name 2–100 characters; publisher type from `PUBLISHER_TYPES`; registration ≤50 characters and required (≥3) for advocate (`Bar Council enrolment number`) and company (`CIN`/`LLPIN`); email is the logged-in user's email (shown read-only; server always stores `user.email` as `contactEmail`); Indian mobile number normalises spaces/hyphens and leading `+91`/`0` and must match `^[6-9]\d{9}$`.
- **Review**: user must confirm that published notices cannot be edited and confirm the declaration.
- Draft saving (`saveDraft`) is lenient about content validation (only ownership/status and image validation plus normalisation), allowing a partly completed draft; submitting (`submitNotice`) runs through the full flow.
- Deleting (`deleteNotice`) is allowed only for `draft` or `pending_payment` notices owned by the user, and is refused if a successful payment exists or a payment is currently pending (in progress).
- Abandoned drafts older than 90 days are pruned by `pruneStaleDrafts`, checked at most once per hour from draft-related store calls.

### 5.3 Notification and email behaviour

- Emails are best-effort and never block the triggering action. If neither SMTP nor Resend credentials/sender are configured, sending logs and skips.
- Mail triggers include welcome at signup, notice received, payment receipt, payment failed, notice status changes (approved/published/revision/rejected/refunded), and payment reminders.
- Email links use `${PUBLIC_BASE_URL}/filings/<noticeId>` (default base `https://www.legalnoticeboard.com`).
- No scheduled marketing email or newsletter system exists.

---

## 6. Payments (Cashfree)

### 6.1 Gateway configuration

- API base: production `https://api.cashfree.com/pg`, legacy test `https://sandbox.cashfree.com/pg`.
- API version header: `x-api-version: 2026-01-01`.
- New orders require `CASHFREE_PROD_APP_ID`/`CASHFREE_PROD_SECRET_KEY`; if missing, `startPayment` fails with "Cashfree live payment keys are not configured."
- Legacy test credentials are read (`CASHFREE_TEST_APP_ID`/`CASHFREE_TEST_SECRET_KEY`, or older `CASHFREE_APP_ID`/`CASHFREE_SECRET`) **only** so existing `cashfree_test` records can be verified, refunded, or reconciled.
- `PUBLIC_BASE_URL` is used for Cashfree `return_url` (`/profile?verify=<orderId>`) and `notify_url` (`/api/cashfree/webhook`). Localhost/invalid/no base URL omits order metadata rather than sending a bad URL.

### 6.2 Order and payment flow

1. `startPayment` requires a logged-in owner and a notice in `pending_payment`.
2. It computes `chargeAmount = NOTICE_FEE` (499), updates the notice amount to ₹499 if stale, creates the Cashfree order first (so gateway failure leaves no pending payment row), then inserts a `payments` document with status `pending`, gateway `cashfree_prod`, and `order_<20 hex>` order ID.
3. Browser opens Cashfree Checkout with the returned `paymentSessionId`.
4. Return verification (`confirmPayment` by payment ID, or `confirmPaymentByOrder` from `?verify=<orderId>`) checks the Cashfree order status. The webhook (`/api/cashfree/webhook`) handles `PAYMENT_SUCCESS_WEBHOOK`/payment status `SUCCESS` and `PAYMENT_FAILED_WEBHOOK`/`FAILED`.
5. `markPaymentPaid` is idempotent: it marks the payment `success`, moves the notice from `pending_payment` → `pending_review` only if still in `pending_payment` (late events never resurrect rejected/approved/published notices), triggers best-effort translation, logs activity, and sends a receipt. `failPayment` only transitions `pending` → `failed` and sends a failure email.
6. Webhook security: raw body ≤1 MB; requires `x-webhook-signature` and `x-webhook-timestamp`; verifies HMAC-SHA256 of `timestamp + rawBody` with the secret for that payment's gateway mode using timing-safe comparison; ignores unknown orders and amount mismatches. There is deliberately **no IP rate limit** on the webhook because Cashfree egress IPs are shared and a 429 could drop a payment event; the signature is the authentication.
7. Refunds use the same mode as the stored gateway, persist the `refundId` (`refund` + 24 hex chars) as `refund_pending` before calling Cashfree (idempotent retry on process failure; Cashfree 409 means already created), then mark `refunded` with `refundedAt`, log activity, and send a refund email. Only rejected paid notices trigger refunds in the admin decision flow.

### 6.3 Payment statuses

`pending` → `success` or `failed`; `success` → `refund_pending` → `refunded` (or idempotent no-op if already `refunded`). Historical `cashfree_test` payments remain readable. Payment state is shown in profile transactions and admin transaction views; admin queue hides failed transactions from user totals as appropriate.

---

## 7. MongoDB storage

### 7.1 Connection and schema management

- The app connects with `MONGODB_URI` using `MongoClient` (`serverSelectionTimeoutMS: 4000`, `connectTimeoutMS: 4000`, `maxPoolSize: 10`, `minPoolSize: 0` — tuned for serverless/free-tier connection limits).
- The connection promise is cached on `globalThis` so Vite HMR/dev reloads reuse one client.
- Without `MONGODB_URI`, the app uses `MemoryCollection` implementations over `globalThis.__lnbMemory`. This is useful for local UI/testing, but **data disappears on restart and is not shared across processes**.
- **No migration framework or migration files are used.** Schema shapes are defined in `src/lib/server/dbTypes.ts`; indexes are created best-effort on connection in `src/lib/server/db.ts`. Do not add `supabase/migrations/` or `drizzle/` files to this project.

### 7.2 Collections and document shapes

#### `users`

```ts
{
  _id: string;            // usr_...
  email: string;          // lowercased, unique
  passwordHash: string;   // scrypt hash stored as "saltHex:hashHex"
  name: string;
  createdAt: Date;
}
```

#### `admins`

```ts
{
  _id: string;                 // adm_... (or env-admin is never stored here)
  email: string;               // lowercased login email; base admins use "<username>@admin.local"
  username?: string;           // base admin username (sparse index)
  name?: string;
  passwordHash: string;        // scrypt "salt:hash"
  role?: "super" | "base";     // missing role treated as "super" for legacy admins
  status?: "active" | "paused" | "revoked"; // missing treated as active
  createdAt: Date;
}
```

The environment super admin (`ADMIN_USERNAME`/`ADMIN_PASSWORD`) is not in MongoDB; it has internal ID `env-admin`, DB-admin role `super`, and public display label `superadmin`.

#### `notices`

```ts
{
  _id: string;                 // ntc_... or imported source ID
  reference: string;           // public LNB-... reference or imported source ID; unique
  ownerUserId: string;         // usr_...; "" for imported newspaper notices
  category: string;
  subcategory: string;
  title: string;
  city: string;
  state: string;
  body: string;
  objectionDays: number;
  publisherName: string;
  publisherType: string;
  registration: string;
  contactEmail: string;        // user login email; public only when published; "" for imported
  phone: string;               // private; returned only to owner for editing
  publicAddress: string;       // normalised non-empty lines; public only when published
  imageUrl: string | null;     // primary image URL (homepage/list previews use this)
  images?: string[];           // all images including primary, max 4; absent on legacy docs
  titleBackground: string | null; // #rrggbb or null
  status: "draft" | "pending_payment" | "pending_review" | "approved" |
          "published" | "revision_requested" | "rejected";
  source: "newspaper" | "user";
  kind: "Original" | "Correction" | "Retraction";
  previousNoticeId: string | null; // parent notice _id for linked correction/retraction
  reason: string | null;       // admin revision/rejection reason
  submittedAt: Date;
  updatedAt: Date;
  publishedAt: Date | null;
  objectionEndDate: Date | null;
  amount: number;              // current fee (499) for user notices; 0 for drafts; actual legacy values kept
  translations: Record<string, string>;      // language code -> body translation
  translationsError: string | null;
  sourceLanguage: string;      // defaults "en"; importer can set "hi"
  titleTranslations: Record<string, string>; // language code -> title translation
  reviewedById?: string | null;
  reviewedByEmail?: string | null; // reviewer display label, not necessarily an email (e.g. superadmin)
  reviewedAt?: Date | null;
}
```

Notes:

- `imageUrl` and `images` are both stored for new notices; legacy documents with only `imageUrl` are normalised on read by `normalizeStoredNoticeImages`.
- `toPublic` strips/limits fields by viewer: `contactEmail` only for owner/admin or published viewers; `publicAddress` only when published; `reviewedByEmail`/`reviewedAt` only owner/admin; phone never appears in `NoticePublic`. `toPublicPreview` additionally truncates `body` and `translations` to 400 characters and adds `previewTruncatedLanguages`.
- `titleTranslations` translates titles; `translations` translates bodies.
- `sourceLanguage` is `en` for new user submissions unless set by importer data; translation runtime treats English as source regardless.

#### `payments`

```ts
{
  _id: string;                 // pay_...
  noticeId: string;            // notices._id
  userId: string;              // users._id
  amount: number;              // recorded payment amount (historical values preserved)
  status: "success" | "failed" | "pending" | "refund_pending" | "refunded";
  gateway: "cashfree_test" | "cashfree_prod";
  orderId: string;             // unique when string
  transactionId: string | null;
  createdAt: Date;
  refundId?: string | null;
  refundedAt?: Date | null;
  reminderSentAt?: Date | null;
}
```

#### `sessions`

```ts
{
  _id: string;                 // 64-char hex session token
  kind: "user" | "admin";
  subjectId: string;           // user/admin _id or "env-admin"
  credential?: string;         // admin only: sha256 fingerprint of password/env password
  createdAt: Date;
  expiresAt: Date;             // 30 days; TTL index removes expired docs
}
```

Admin sessions are valid only while the credential fingerprint still matches the current stored password hash or environment password; rotating the password immediately invalidates older admin sessions. User and admin sessions use separate cookies (`lnb_session`, `lnb_admin_session`), both `httpOnly`, `SameSite=Lax`, and `Secure` when `NODE_ENV=production`.

#### `activity`

```ts
{
  _id: string;                 // act_...
  actor: string;               // user/admin id or "system"
  action: string;              // e.g. notice_submitted, payment_success, notice_approved
  detail: string;
  at: Date;
}
```

The log is bounded: once the collection reaches `ACTIVITY_LIMIT = 500`, `logActivity` prunes it down to the newest `ACTIVITY_KEEP_AFTER_PRUNE = 100` entries. `adminActivity` returns pages of 20 and replaces the environment super admin actor/detail occurrences of the login username with `superadmin` so base admins never learn it.

#### `settings`

```ts
{
  _id: "site";
  maintenance?: boolean;
  maintenanceMessage?: string;
  updatedAt?: Date;
  updatedBy?: string;
}
```

Single-document site settings. `getSiteSettings` has a 3-second in-memory cache. Maintenance mode returns a 503 maintenance HTML page with `Retry-After: 3600` for public GET routes while `/admin*` and asset paths stay reachable; non-GET requests pass through. Only the super admin can toggle it.

### 7.3 Indexes

Created best-effort on MongoDB connection:

| Collection | Index | Notes |
| --- | --- | --- |
| `sessions` | `{ expiresAt: 1 }` | TTL `expireAfterSeconds: 0` |
| `sessions` | `{ subjectId: 1 }` | Session lookup/clearing by user/admin |
| `notices` | `{ status: 1, publishedAt: -1 }` | Public listing and latest published |
| `notices` | `{ reference: 1 }` | Unique |
| `notices` | `{ ownerUserId: 1, submittedAt: -1 }` | Profile/draft listings |
| `notices` | `{ status: 1, submittedAt: -1 }` | Admin queue by status |
| `notices` | `{ reviewedById: 1 }` | Reviewer counts |
| `users` | `{ email: 1 }` | Unique |
| `admins` | `{ email: 1 }` | Login lookup |
| `admins` | `{ username: 1 }` | Sparse; base-admin username lookup |
| `payments` | `{ orderId: 1 }` | Unique partial where `orderId` is a string |
| `payments` | `{ noticeId: 1, status: 1 }` | Per-notice payments |
| `payments` | `{ userId: 1, createdAt: -1 }` | User payment history |
| `activity` | `{ at: -1 }` | Newest activity/retention prune |

Index failures are swallowed on cold start (`Promise.allSettled` for query indexes, TTL index catch) so the site can boot while indexes are first created.

### 7.4 Legacy data handling (no data migration)

- Legacy notices with only `imageUrl` are normalised at read time to `images = [imageUrl]` and the same primary image; they do not require a DB migration.
- Pending-payment notices with legacy amounts (`100`, `300`, etc.) are updated to `NOTICE_FEE` (499) when `saveDraft` saves them or `startPayment` begins payment; profile displays 499 for pending payment while historical successful payment rows keep their recorded amounts.
- Existing `cashfree_test` payments remain valid for verification/refund if legacy test credentials are present; new payments are always production.
- Existing notices/references are kept as-is; no blanket reference rewrite is performed for published notices.
- Imported newspaper notices have `_id = reference = source ID`, `ownerUserId = ""`, `contactEmail = ""`, and static image paths under `/real_data/...` if an image exists. Importing updates existing records without overwriting their status and fills missing translations.

---

## 8. Previews, caching, Redis, and performance

### 8.1 Preview rule (400 characters)

- `NOTICE_PREVIEW_CHARS = 400` in `src/lib/notice-preview.ts`.
- `noticePreviewText` truncates by Unicode code points (`Array.from`), ends with `…`, and `noticeTextTruncated` reports whether it was cut.
- `previewNoticeTexts` truncates `body` and every stored translation, returning `truncatedLanguages` (`"original"` for the body or language codes).
- Listing and anonymous publisher responses use `toPublicPreview`, which returns only compact previews for caching and list/publisher read models. `previewTruncatedLanguages` lets the UI still show "Read more" after a cached preview has shortened the stored text.
- Full notice detail pages always load the full body/translation directly from MongoDB and are **not** cached in Redis, keeping long notice text out of Redis.

### 8.2 Redis REST cache

- Implementation is in `src/lib/server/cache.ts`, using Redis REST (no TCP client) so it works on worker/serverless runtimes.
- Env accepted: `UPSTASH_REDIS_REST_URL`/`UPSTASH_REDIS_REST_TOKEN` or `REDIS_REST_URL`/`REDIS_REST_TOKEN` (both names are read by the cache/redis helper). `CACHE_ENABLED=false|0|no|off` disables caching; default enabled.
- Reads are two-tier: process memory first, then Redis. When Redis is configured, memory entries live at most `MEMORY_TTL_MS = 30_000` so cross-instance invalidations become visible quickly. HTTP timeout is 1.5 seconds; failures fall back to null/load, never fail the request.
- Without Redis, caching falls back to per-process memory (TTL 1 hour for public read models).
- Cache keys and TTLs:
  - `lnb:public:list:v3:${offset}:${limit}:${category}:${state}:${from}:${to}` — public list pages, default TTL 1 hour; query uses `{status:"published"}` plus optional category/state/publishedAt date range. Returns compact preview rows. Default page size 50, max accepted limit 500. Homepage asks for 70 initially and 24 per "Load more".
  - `lnb:publisher:v3:${userId}` — anonymous publisher profile, TTL 1 hour, compact previews only.
  - `lnb:stats:published` — published count for About, TTL 60 seconds.
- Full notice pages are not cached by this layer. A legacy `lnb:notice:` prefix is still cleared on invalidation.
- Every notice write calls `invalidatePublicCache()`: clears `lnb:public:`, `lnb:notice:`, `lnb:publisher:`, and `lnb:stats:` prefixes from memory and via Redis `SCAN`/`DEL`. `updateNotices` batches multiple updates and clears once after the loop.
- Public list queries are served by the `{status, publishedAt}` index and use MongoDB `skip`/`limit` pagination. No full-collection load for the public list.

### 8.3 CDN response cache headers

- `src/start.ts` adds `Cache-Control: public, s-maxage=60, stale-while-revalidate=300` to successful GET responses for `/`, `/filings`, `/filings/`, `/filings/<one segment>`, and `/blog*` **only when** the request has no `lnb_` session cookie and the response has no existing `cache-control`. Signed-in requests and non-public routes are not marked cacheable.

### 8.4 Rate limiting, locks, and visit counting

- Rate limiting uses `@upstash/ratelimit` sliding windows when Redis is configured, with keys prefixed `lnb:rl:<name>`. Without Redis, it falls back to a per-process in-memory map (per-instance only, not shared across server instances; logs a warning). Current limits:
  - signup: 5/minute per email
  - user login: 8/minute per email
  - admin login: 5/minute per input identifier
  - admin signup: 3/minute per email
  - image upload: 10/minute per user ID
  - Cashfree webhook: intentionally none (HMAC signature check instead)
- Admin record locks (`src/lib/server/lock.ts`) use Redis `SET NX PX` keyed `lnb:lock:<name>` when Redis is configured, with process-local fallback. Default TTL 15 seconds; release is token-checked so a lock that expired and was re-acquired is not released by the previous holder.
- Visits (`src/lib/server/visits.ts`) require Upstash Redis; without Redis nothing is recorded and insights says so. It records only GET requests that accept `text/html`, skips `/assets`/paths containing a dot, drops bot/preview user agents, and hashes `IP + user-agent` with SHA-256 truncated to 16 hex chars (no raw IP or UA stored). Daily HyperLogLog unique visitors (`lnb:uv:<IST-date>`) and page-view counters (`lnb:pv:<IST-date>`) expire after 120 days. Insights requests 30 days and unions HyperLogLogs for unique visitors.
- Public page traffic is counted asynchronously without awaiting, so tracking never adds request latency or breaks a response.
- Redis is also required for shared cross-instance sessions? No — sessions are stored in MongoDB; Redis is for cache, limits, locks, and analytics. Maintenance/auth also work from MongoDB.

---

## 9. Security, auth, and operations

### 9.1 Authentication and authorization

- User passwords are hashed with Node `scryptSync` using a random 16-byte salt and 64-byte derived key, stored as `salt:hash`. Verification uses `timingSafeEqual`.
- User signup requires a valid email, password ≥8 characters, and name ≥2 characters; duplicate email is rejected. Login looks up the lowercased email.
- Sessions are random 32-byte hex tokens stored in MongoDB with a 30-day expiry; logout revokes the session and clears the cookie.
- Admin login accepts the environment super-admin username/password using timing-safe comparisons, or a database admin by lowercased email or username. Base admins with `paused`/`revoked` status are rejected at login and by `requireAdminId`.
- `requireAdminId` rejects stale `env-admin` sessions if environment credentials are removed. `requireSuperAdminId` allows `env-admin` or a DB admin whose `role ?? "super"` is `super`.
- Password/minimum rules: user ≥8 chars; admin first-run signup ≥10 chars; base-admin creation ≥8 chars, username `3–40` chars matching `[A-Za-z0-9._-]`, duplicate usernames rejected. Changing a base admin's status to `revoked` deletes their sessions; clearing sessions deletes all sessions for that admin. Rotating credentials invalidates old admin sessions through the credential fingerprint.

### 9.2 Middleware and headers

- **CSRF**: `createCsrfMiddleware` filters `handlerType === "serverFn"`, protecting server functions from cross-site calls.
- **Security headers** on every response: `Strict-Transport-Security: max-age=31536000; includeSubDomains`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`. In production, also sets a CSP: `default-src 'self'`, `script-src 'self' 'unsafe-inline' https://sdk.cashfree.com`, `style-src 'self' 'unsafe-inline'`, `img-src 'self' data: blob: https:`, `font-src 'self' data:`, `connect-src 'self' https:`, `frame-src https:`, `form-action 'self' https:`, `object-src 'none'`, `base-uri 'self'`, `frame-ancestors 'none'`.
- **Maintenance middleware**: public GET routes return 503 maintenance HTML when enabled; `/admin*` and assets bypass.
- **Error middleware / server wrapper**: converts uncaught SSR errors to a rendered error page instead of h3's JSON `{"unhandled":true}`, while preserving HTTP status errors.
- **Visit middleware**: non-blocking visit tracking as described above.
- **Cache-header middleware**: described in 8.3.
- **Public/private robots**: `robots.txt` allows crawling and points to `/sitemap.xml`; admin/auth/profile/publisher/notice API pages set `noindex` or are excluded from the sitemap. Published notice head emits `index,follow`, unpublished emits `noindex`. Sitemap includes static routes marked `sitemap: true` and all `BLOG_POSTS`; individual notices are excluded intentionally.

### 9.3 Environment variables

Copy `.env.example` to `.env` locally; never commit `.env` or any secret. Known variables:

| Variable | Needed for | Notes |
| --- | --- | --- |
| `MONGODB_URI` | Persistent storage | Without it, in-memory fallback resets on restart |
| `ADMIN_USERNAME`, `ADMIN_PASSWORD` | Environment super admin | If set, first-run DB admin signup is disabled; hidden login name displayed as `superadmin` |
| `PUBLIC_BASE_URL` | Email links, Cashfree return/webhook URLs | Production default used by email fallback: `https://www.legalnoticeboard.com` |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` (or `REDIS_REST_*`) | Redis cache, shared rate limits/locks, visitor analytics | Required for visit counts/insights; otherwise local memory fallbacks |
| `CACHE_ENABLED` | Toggle Redis/process cache | Default on; `false`/`0`/`no`/`off` disables |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | User image uploads | Shown error if an image is attached without config; image-free notices still work |
| `CASHFREE_PROD_APP_ID`, `CASHFREE_PROD_SECRET_KEY` | Live payments | Required for starting payment |
| `CASHFREE_TEST_APP_ID`, `CASHFREE_TEST_SECRET_KEY` (legacy `CASHFREE_APP_ID`/`CASHFREE_SECRET`) | Legacy test payment verification/refunds | Never used for new orders |
| `TITAN_SMTP_HOST`, `TITAN_SMTP_PORT`, `TITAN_EMAIL`, `TITAN_PASSWORD` | Preferred transactional email SMTP | Port 465 uses TLS; `EMAIL_FROM` optional override |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` | Generic SMTP fallback | Used only if Titan vars absent |
| `RESEND_API_KEY` | Resend HTTP email fallback | Used if no SMTP configured, requires sender (`EMAIL_FROM`/`TITAN_EMAIL`) |
| `EMAIL_FROM` | Sender address | If absent, Titan email becomes `Legal Notice Board <TITAN_EMAIL>`; if neither sender exists, mail is skipped |
| `NODE_ENV` | Production mode | `production` enables secure cookies and CSP |

### 9.4 Scripts and local operations

- Newspaper import:

  ```bash
  node scripts/import-notices.mjs
  node scripts/import-notices.mjs real_data/toi_legal_notices_20261228.json --dry-run
  node scripts/import-notices.mjs real_data/other.json --limit 5
  node scripts/import-notices.mjs --no-translate
  node scripts/import-notices.mjs --force
  node scripts/import-notices.mjs --dedupe
  ```

  With no file argument it reads `real_data/ht_delhi_legal_notices.json`; any other JSON file can be passed as an array or `{ notices: [...] }`. Requires `MONGODB_URI` in `.env`/environment; upserts by source `_id`; sets `sourceLanguage` (`hi` or `en`), `status: "published"` on first insert, city from `publication` brackets, and state from an item `state` field or the edition city (New Delhi/Delhi, Ahmedabad/Gujarat, Mumbai/Maharashtra, Goa/Goa). It translates missing body and title languages via the Google endpoint and checkpoints per notice; `--dedupe` removes repeated notices for the same ID prefix by normalised body text. `--dry-run` writes nothing. Imported notices set `imageUrl` only when the source item has an `image`. After a real import the script clears the public Redis cache prefixes, matching app writes.

- `scripts/seed-base-admins.mjs` is a local-only file and is `.gitignore`d. **Do not commit it** (it may contain credentials).
- `blog.txt` is a local scratch file currently untracked; **do not commit it**.

### 9.5 Build, typecheck, and test commands

Run from the repository root. On Windows PowerShell, invoking the local Node entrypoints directly avoids npm script quoting issues.

```bash
npm install
npm run dev                 # node --env-file-if-exists=.env vite dev
npm run build               # vite build

# Typecheck (no dedicated npm script):
node node_modules/typescript/bin/tsc --noEmit

# Tests:
node node_modules/vitest/vitest.mjs run
node node_modules/vitest/vitest.mjs      # watch mode via npm run test:watch
```

Equivalent npm commands: `npm run test`, `npm run lint`, `npm run format`, `npm run build:dev`, `npm run preview`.

Current test coverage includes routing, notice search/filters, registry demo helpers, Notice Journal, notice images (validation, primary selection, ordering), 400-character previews, translation component behaviour, pricing constants/UI expectations, payment refund idempotency, cache enable/memory/Redis fallback, session handling, stale draft pruning, activity retention, management demo, and admin aggregation helpers.

---

## 10. Documentation reconciliation

`docs/whitepaper.md` is a dated technical snapshot (**22 December 2026**) kept for historical context only. Where it conflicts with the current code or this README, **this README and the catalogued implementation above are authoritative**. Known stale claims in the whitepaper include:

- `/filings` is no longer a public listing; it redirects to `/`. The homepage is the registry, and notice detail pages remain at `/filings/$noticeId` and pretty publisher/reference URLs.
- New notice references are `LNB-{city}-{yyyymmdd}-{username}-{last6phone}`, not the old sequential/sample `LNB-2026-XXXXXX` format. `LNB-2026-XXXXXX` survives only in static sample/demo fixtures.
- Payments are production-only Cashfree; there is no mock/test payment mode for new orders. Legacy test credentials are accepted only for existing records.
- Pricing is flat ₹499 current / ₹999 struck-through original; image fees/add-ons are removed and four images are included free.
- Notices support up to four images with a required primary image; legacy single-image notices are normalised at read time. Homepage shows only the primary image; notice/review/admin pages show all images primary-first.
- Listing and publisher responses use compact 400-character previews and `v3` cache keys; full notice bodies are not cached in Redis.
- Route/function details have changed: `getNoticeById` handles both internal ID and reference; pretty URL lookup ignores the username segment; `parseRegistrySearch` drives live registry query params; `parseNoticeFilters` remains only for the static fixture helper.
- Live notice pages show all ten languages, user-submitted notices use the permanently underlined profile credit, and logged-out notice pages hide "My profile"/management chrome.
- The Notice Journal was simplified: `/blog` has no filters, sort, search, counts, theme toggle, nav buttons, or hero; it has 20 canonical guides (with three unlisted legacy short posts still directly addressable).
- The Cashfree webhook has **no** IP rate limit; rate limiting has a process-local fallback when Redis is absent (not a no-op). Webhook authentication is the HMAC signature plus amount check.
- The About page uses a live published count through the server cache layer (Redis when configured) and explicit yellow `[placeholder]` slots for unpublished operator facts, not fabricated facts.
- The old Lovable scaffold README ("India Notice Nest" build prompt and `/home` coming-soon description) is superseded by this handbook; there is no `/home` route.

`AGENTS.md` project rules remain in force: only push to `master`, never rewrite published history (no force-push/rebase/amend/squash of pushed commits), keep `/admin` secret, do not commit `blog.txt` or `scripts/seed-base-admins.mjs`, do not add `supabase/migrations/` or `drizzle/`, keep secrets out of the browser/repo, and keep sample data/pure helper rules as described in the source files.

---

## 11. Known limitations and follow-ups

These are honest current constraints; do not document them as solved.

1. **Homepage filtering is over loaded notices only.** Filters/search on `/` run client-side over rows already fetched (initially up to 70 compact previews, then 24-row pages). Full-text search across all stored notices is not implemented. The UI tells the reader to load more to search further. Advanced search rebuilds query params but still lands on the same loaded-rows behaviour.
2. **Preview-limited search data.** Cached list/publisher responses truncate body and translations at 400 characters; search/display on loaded rows therefore cannot match words beyond that preview unless the full notice is loaded. This is the deliberate Redis-compactness trade-off.
3. **No admin MFA/TOTP.** Admin protection relies on password + session + secret path + CSRF/rate limits; there is no second factor.
4. **No automated scheduler/cron in this repo.** Stale-payment reconciliation and 48-hour payment reminders are admin-triggered actions; stale draft pruning runs opportunistically at most hourly; translation retry is not background-scheduled. External cron must call these functions if automation is wanted.
5. **Runtime translation is best-effort and English-sourced.** User submissions default to `sourceLanguage = "en"`; MyMemory failures leave missing translations with `translationsError`, and the notice page disables unavailable languages while still showing all ten buttons. Translation requests cap input at 4,500 characters. Bulk imports use a separate translation path with per-notice checkpoints.
6. **About page launch placeholders remain.** Yellow `[launch month]`, `[export policy]`, `[archival or continuity arrangement]`, `[registered trust / Section 8 company]`, `[registration number]`, `[registered address]`, `[reviewer name(s)]`, `[enrollment number(s)]`, `[the review standard applied]`, `[phone]`, and `[response time]` must be filled with verified facts before launch. Do not invent these.
7. **Legacy journal entries remain published by direct URL.** Three short legacy posts are not listed on `/blog` but still resolve at `/blog/$slug` and are included in `BLOG_POSTS` sitemap output. Retiring or relabelling them is a product decision still open. The footer link is still labelled "Blog" rather than "The Notice Journal" (optional follow-up).
8. **Admin metrics scale assumptions.** Dashboard overview uses MongoDB aggregations and indexed counts, but `adminTeam` loads all notices to count reviewer approvals; `adminInsights` loads all users/notices into memory for daily counts; `adminTransactions` loads all payments and sorts in memory before slicing 25/page; `adminUsers` runs three count queries per listed user. These are acceptable for the current small registry but should be aggregated/paginated server-side if volume grows.
9. **Pretty URL slug is cosmetic.** `/{publisher-slug}/{reference}` does not validate the first segment against the notice's publisher. A wrong slug still resolves as long as the second segment is a valid visible notice ID/reference. Treat the first segment as presentational.
10. **Static sample route remains.** `/notices/$noticeId` renders legacy `src/lib/notices.ts` sample fixtures and is separate from live DB notices; it is not the production notice page. Keep or retire it deliberately.
11. **Email deliverability configuration not verifiable from this repo.** SPF/DKIM/DMARC records for the sending domain are external DNS settings; transactional mail is best-effort and silently skipped if no sender/credentials are configured.
12. **Free-tier MongoDB limits.** The current M0/free tier cannot shard or add read replicas; connection pooling is intentionally small (`maxPoolSize: 10`). Long-term traffic growth needs a paid Atlas tier or a different scaling plan. Serverless instances also mean process-memory cache/rate limits/locks are per instance unless Upstash Redis is configured.
13. **No user-facing email change/password reset flow.** Account creation/login/logout and profile notice/payment management exist; password/email change and forgot-password flows are not implemented in the current routes/server functions.
14. **No real legal advice.** The site records submitted notices and provides general information; it is not a legal adviser, and the footer disclaimer says so.

---

## 12. Quick verification checklist for contributors

- [ ] Did the change preserve the ₹499 / struck-through ₹999 flat-fee rule with no image pricing?
- [ ] If images are touched, are all four limits/primary rules still enforced server-side and does the homepage still use only the primary image?
- [ ] Are unpublished notices hidden from public lookups (except owner/admin), and does a zero-published publisher profile still stay hidden?
- [ ] Are person names/emails kept private where required (phone private, email only published/owner/admin, base admins unable to see super admin)?
- [ ] Are `/admin` links absent from public navigation/sitemap and admin pages still `noindex`?
- [ ] Does a notice write still invalidate public caches, and are long notice bodies still kept out of Redis?
- [ ] For a notice-content change, are all ten language buttons still offered and the original-governs rule preserved?
- [ ] If routing or URL shapes changed, did legacy `/filings/$noticeId`, `/registry/$noticeId`, `/filings/`, and `/blogs` redirects remain intact?
- [ ] Did tests, TypeScript check, and production build pass? (`node node_modules/typescript/bin/tsc --noEmit`, `node node_modules/vitest/vitest.mjs run`, `node node_modules/vite/bin/vite.js build`)

Only commit and push to `master` when the working tree is clean of secrets and unintended files such as `blog.txt` and `scripts/seed-base-admins.mjs`. Never rewrite pushed history.
