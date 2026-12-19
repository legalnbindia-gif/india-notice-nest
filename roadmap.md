# Roadmap

- [x] Coming soon page at / (categories, benefits, contact; no waitlist)
- [x] Notice portal at /home with search and filters
- [x] Notice detail pages
- [x] Post a Notice flow (preview only — nothing is saved)
- [x] Registry layout as default homepage, preserving /home and /home/newspaper_v1
- [x] Daily IST date and source disclaimer icons
- [x] Original, English, Hindi and Kannada demo reading with saved language preference
- [x] Searchable state/category filters and advanced calendar date range
- [x] Switch original/translated notice text in place on hover or click
- [x] Remove “Sample notices” from the top-right header

- [ ] Admin dashboard and interactive approval queue (fictional preview pending scope choice)
- [ ] Own profile, notice history and fictional transaction history
- [ ] Immutable publication warning and linked correction/retraction notices
- [ ] Refine login/signup without a footer; check management flows
- [x] Preview-only confirmed; no real accounts, saved moderation or payments

## SEO (planned, revisit before public launch)

Goal: make the published notice detail pages discoverable without index bloat.
Canonical domain: `https://www.legalnoticeboard.com`.

- [ ] Make published notice pages indexable: remove the blanket `noindex` in `filings.$noticeId.tsx`, keep it for drafts / pending / owner-admin views
- [ ] Add canonical URLs on every page (guard against www vs apex, `?q=`/`?page=` variants and Vercel preview domains)
- [ ] Per-notice meta title and description (reference, category, city, date, body excerpt) plus `og:title` / `og:description` / `og:url`
- [ ] JSON-LD: `Organization`/`LegalService` on the homepage, `WebSite` + `SearchAction`, `Article` + `BreadcrumbList` on notice pages
- [ ] Sitemap: fix `BASE_URL` to the www domain, add `Sitemap:` to `robots.txt`, drop demo/utility pages, include published notices with `lastmod`
- [ ] Chunked sitemap index (50k URLs per file) once notice count grows; stream entries from MongoDB instead of building one big array
- [ ] `noindex,follow` for filtered / sorted / paginated listing variants (combinatorial URLs)
- [ ] Server-side pagination for the registry before 1M notices (the homepage currently ships every notice)
- [ ] Social share image (`og:image`) and descriptive `alt` text for notice images
- [ ] Search Console verification and monitoring (indexed vs discovered, duplicate reports)
- [ ] Guardrails: index only explicit published detail pages; keep contact emails out of snippets; redaction / takedown process for personal data
- [ ] Review thin or duplicate notices (short text, repeated classifieds) as `noindex` candidates

Known trade-offs: index bloat and quality dilution, Googlebot crawl cost on serverless, privacy and legal exposure of personal data (DPDP), spam harvesting of emails, and maintenance risk if noindex rules are wrong.
