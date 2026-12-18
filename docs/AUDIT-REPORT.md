# Security and SEO / AEO / GEO Audit — December 2026

Scope: the whole repository (`frontend/` Next.js 16 website, `backend/` Payload CMS 3.91 on PostgreSQL, `shared/`).
All checks were run locally on **Node 20.19.5** against development and production builds with a fresh database.
Nothing was tested against a live deployment (there isn't one yet).

**Statuses:** Fixed = implemented and verified · Already Compliant = no change needed · Needs External Access = needs a deployed site, credentials or a third-party account · Requires Further Attention = more work needed or not verifiable here.

---

## Part 1 — Security

### Stack as found
Payload's own auth (JWT in an HttpOnly cookie, pbkdf2 password hashing) and access functions on every collection; Postgres through Drizzle (parameterised queries); website reads the CMS over REST and authenticates itself with a shared secret header. No Supabase, no RLS, no webhooks, no AI provider calls.

### Vulnerabilities found (prioritised)

| # | Severity | Finding | Status |
|---|----------|---------|--------|
| 1 | **Critical** | `secret: process.env.PAYLOAD_SECRET \|\| ''`: a missing secret meant an empty JWT signing key, so admin sessions could be forged | Fixed: backend refuses to start unless `PAYLOAD_SECRET` and `FRONTEND_SECRET` are ≥ 32 chars |
| 2 | High | Media accepted `image/*`, including **SVG**, served from the admin's own origin. An editor could upload script-carrying SVG and hijack an admin session (stored XSS → privilege escalation) | Fixed: raster images + PDF only, file type checked from content, 10 MB limit, media served with `sandbox` CSP |
| 3 | High | No login lockout (unlimited password guessing) | Fixed: 5 attempts → 15-minute lock, 8-hour sessions |
| 4 | High | Known vulnerabilities: sharp < 0.35.5 (librsvg), undici ≤ 7.30.0, happy-dom ≤ 21.0.3 | Fixed: upgraded/overridden (Node 20-compatible); `npm audit --omit=dev` shows 0 high/critical |
| 5 | Medium | Preview links carried the raw shared secret in the URL (visible in logs and browser history; the dev log printed it) | Fixed: signed, path-bound, 2-hour HMAC links; secret never in a URL; constant-time checks |
| 6 | Medium | Contact form had no rate limit (spam / database filling) | Fixed: 5 per visitor per 10 min, 100 per hour site-wide, plus field length limits in the CMS |
| 7 | Medium | No security headers (CSP, framing, nosniff, HSTS) | Fixed: nonce-based CSP on the website, strict CSP + `frame-ancestors` on the admin, HSTS in production |
| 8 | Medium | Links typed in the CMS rendered unfiltered (`javascript:` URLs) | Fixed: `safeHref()` on every CMS link |
| 9 | Medium | Website process loaded the database password and signing key (single root `.env`) | Fixed: `backend/.env` and `frontend/.env`, each with only what it needs |
| 10 | Low | Unused GraphQL API exposed | Fixed: disabled |
| 11 | Low | Failed logins logged full stack traces | Fixed: logged as one line |
| 12 | Low | Secret comparison with `===` (timing) | Fixed: `timingSafeEqual` |
| 13 | Low | Admin/API indexable by search engines | Fixed: `X-Robots-Tag: noindex` + robots.txt on the backend |

### Checklist

| Area | Item | Status |
|------|------|--------|
| Database & access | Row-Level Security | Already Compliant (N/A): not Supabase. One DB role, authorisation enforced by Payload access functions on every collection (tested) |
| | Parameterised queries | Already Compliant: Drizzle ORM; no raw SQL in app code |
| | Server-side permissions for sensitive operations | Fixed/verified: visitors can't read enquiries/users, edit content or settings, or create users; editors can't promote themselves |
| | Admin routes and APIs protected | Already Compliant + tested; first-register closed once an admin exists |
| API & network | Strict CORS | Already Compliant: CORS/CSRF allow only `FRONTEND_URL` |
| | Secrets only on the server | Fixed: env split; bundle scan of the production build finds no secret |
| | Rate limiting | Fixed (contact form, logins). In-memory: Requires Further Attention if run on several instances |
| | Webhook signatures | Already Compliant (N/A): no inbound webhooks. The cache-refresh call is secret-protected |
| Auth & sessions | Email verification | Already Compliant (N/A): no public sign-up; admins create accounts |
| | Password hashing | Already Compliant: Payload pbkdf2-sha256 with salt (Argon2/bcrypt not configurable in Payload) |
| | Cookie flags | Fixed: HttpOnly, SameSite=Lax, Secure in production |
| | Token expiry/signature | Fixed: 8-hour expiry, strong mandatory signing key |
| | Privilege escalation | Already Compliant + tested (role field admin-only) |
| Input & files | Server-side validation | Fixed: website validation + CMS `maxLength` on every enquiry field |
| | Upload type/size/content | Fixed + tested (SVG and HTML-disguised-as-PNG rejected, > 10 MB rejected) |
| | Safe filenames / path traversal | Already Compliant: Payload sanitises filenames and serves from its own route |
| | XSS / SQLi / CSRF | Fixed: CSP nonce, link filter, JSON-LD escaping; React output encoding; Payload CSRF list; Next server actions check Origin |
| Secrets | `.env` git-ignored | Already Compliant (`.env` pattern covers both apps) |
| | Secrets in history | Already Compliant: GitHub history checked, no `.env` or secret ever committed |
| | Logs | Fixed: form errors log only the reason; preview secret no longer in URLs |
| | Debug/stack traces in production | Already Compliant: Next/Payload hide details; tested API errors leak no stack |
| Frontend | Frontend + backend authorisation | Already Compliant: website has no privileges beyond the shared secret |
| | CSP | Fixed: nonce + `strict-dynamic`, `object-src 'none'`, `frame-ancestors` |
| | Tokens in localStorage | Already Compliant: Payload uses HttpOnly cookies |
| | Dependencies | Fixed (high/critical). 5 moderate remain in `drizzle-kit`'s esbuild dev server (only used to generate migrations, never exposed): Requires Further Attention when Payload updates it |
| | Security headers | Fixed + tested on both apps |
| AI integrations | All items | Already Compliant (N/A): no AI provider calls in the app |

### Tests executed
`tests/security.test.mjs`: **21/21 pass** against the production build (headers and nonce rotation, GraphQL off, access control, first-register closed, error leakage, signed preview incl. tampered/expired/wrong-key/far-future/open-redirect cases, editor privilege escalation, SVG/HTML/oversize uploads, media sandbox headers, `javascript:` link filtering, contact rate limit (exactly 5 of 7 accepted), login lockout, secrets absent from browser bundles, `.env` ignored). Startup refusal with a short secret checked by hand. Browser run (admin login, dashboard, page editor, Live Preview, website pages) showed **no CSP violations**.

---

## Part 2 — SEO, AEO and GEO

### A. SEO

| # | Item | Status | What was done |
|---|------|--------|---------------|
| 1 | Noindex tags | Fixed | No unintended noindex. Added noindex for draft previews, `/next/*` routes, and the whole admin/API |
| 2 | Meta titles | Fixed | Unique, descriptive titles on every page (`Title · Mosi Digital`); starter titles rewritten |
| 3 | Meta descriptions | Fixed | Page-specific descriptions (≈130–165 chars) rewritten from facts already on the site |
| 4 | Image alt text | Fixed | CMS requires alt text; new `CmsImage` uses it; decorative canvas/illustration hidden from assistive tech |
| 5 | Core Web Vitals | Fixed (local), Needs External Access (field data) | CLS 0; home LCP 3.7 s → 2.5 s, services 3.1 s → 2.2 s (Lighthouse mobile, local); content cache; first-screen text animated in CSS |
| 6 | XML sitemap | Fixed | `/sitemap.xml` from the CMS with last-modified dates, linked from robots.txt |
| 7 | Open Graph | Fixed | og:title/description/url/image/type/site_name, Twitter cards, generated 1200×630 share images |
| 8 | Broken links | Fixed/verified | Crawl of all pages: no broken internal links; missing favicon (console 404) added |
| 9 | Heading hierarchy | Fixed | Card titles become H2 when a section has no heading; footer labels no longer headings |
| 10 | Backlink strategy | Requires Further Attention | Recommendations below |
| 11 | URL slugs | Already Compliant + Fixed | Readable slugs kept; `/home` now 308-redirects to `/` (duplicate removed) |
| 12 | Internal linking | Fixed | "Keep reading" related articles on posts; existing footer/service links kept |
| 13 | Canonical tags | Fixed | Self-referencing canonical on every page and post |
| 14 | HTTPS | Fixed (config), Needs External Access (verify) | HSTS in production, `upgrade-insecure-requests`, optional `FORCE_HTTPS` redirect |
| 15 | Image optimisation | Fixed | WebP resized copies, `srcset`/`sizes`, width/height, lazy loading, high priority for post covers |
| 16 | Schema markup | Fixed | Organization, WebSite, WebPage types, BreadcrumbList, FAQPage, Service list, Product+Offer (templates), BlogPosting |
| 17 | Google Search Console | Needs External Access | Verification codes via `GOOGLE_SITE_VERIFICATION` / `BING_SITE_VERIFICATION`; submit the sitemap after deploy |
| 18 | Single H1 | Fixed | Every page has exactly one H1 (FAQ page had none); headline words no longer run together ("futureof") |
| 19 | Robots.txt | Fixed | Public site allowed, `/next/` disallowed, sitemap referenced |
| 20 | Mobile responsiveness | Fixed/verified | 360/390/768/1440 px: no horizontal overflow, no tiny text; small tap targets enlarged to 44 px |

Lighthouse (mobile, local production build): SEO **100**, Best Practices **100** on all pages tested; Accessibility 100 (about, blog) and 96 (home, services: see outstanding issues).

### B. AEO

| Item | Status | Notes |
|------|--------|-------|
| Question-based content | Already Compliant + Fixed | FAQ covers cost, timelines, e-invoicing, payments, hosting, support |
| Direct answers | Already Compliant | FAQ answers lead with the answer |
| FAQ sections | Fixed | FAQPage structured data built from exactly the visible questions (Google only shows FAQ rich results for some sites; still useful to answer engines) |
| Semantic HTML | Fixed | One H1, correct heading levels, `<time>`, `<article>`, `<aside>`, labelled nav |
| Clear definitions | Fixed | Blog post now defines ZRA Smart Invoice, who must use it and from when |
| Answer extraction | Fixed | Short sections with question headings in the article |
| Structured data | Fixed | See SEO #16; validated as JSON on every page |
| Search intent | Fixed | Titles/descriptions aligned: services (commercial), templates (transactional), FAQ/blog (informational), contact (navigational) |
| Conversational queries | Already Compliant | FAQ phrased as real questions |
| Trust and accuracy | Fixed | ZRA facts checked against current sources, dated, attributed to ZRA and the VAT (Amendment) Act No. 23 of 2024, with a "not tax advice" note |

### C. GEO

| Item | Status | Notes |
|------|--------|-------|
| Entity clarity | Fixed | Organization schema on every page; factual "at a glance" (who/what/whom/where/how) on About; `/llms.txt` |
| Consistent business information | Fixed | All facts come from one place (Settings); placeholder contact details excluded from structured data and llms.txt |
| Authoritative content | Requires Further Attention | One article; needs more original guides (see next steps) |
| Evidence and citations | Fixed | Source added to the tax article |
| Original insights / first-party data | Requires Further Attention | Publish real case studies once projects ship |
| Semantic relationships | Fixed | `@id` links: pages → WebSite → Organization; services `provider`; `knowsAbout` |
| Descriptive headings | Fixed | |
| Machine-readable content | Fixed/verified | All text is in server-rendered HTML; demo dashboard figures marked `data-nosnippet` so they aren't quoted as facts |
| Source accessibility | Fixed | No auth/CDN blocks on public pages; robots allows all public content |
| Crawler policies | Fixed | Deliberate: search and answer crawlers allowed; training crawlers allowed by default with a one-line opt-out (`BLOCK_AI_TRAINING=true`) |
| Content freshness | Fixed | Published and updated dates on posts, `dateModified` in schema, sitemap last-modified |
| Reputation & mentions | Requires Further Attention | Recommendations below |
| AI visibility measurement | Needs External Access | Baseline plan below |

No promise is made about rankings, indexing or AI citations.

### Tests executed
`tests/seo.test.mjs`: **12/12 pass** (sitemap coverage, robots, llms.txt, /home redirect, every internal link, single H1, unique titles/descriptions, canonical, OG/Twitter tags, valid JSON-LD with Organization/WebPage/Breadcrumbs, no placeholders in schema, headline spacing, alt attributes, FAQPage matches visible text, BlogPosting dates).

---

## Files changed

**New:** `backend/.env.example`, `frontend/.env.example`, `backend/src/revalidate.ts`, `backend/src/app/robots.ts`, `backend/src/migrations/20261217_090747_seo_blog_labels.ts` (adds two settings columns, non-destructive), `frontend/src/proxy.ts`, `frontend/src/lib/{seo.tsx,safeHref.ts,rateLimit.ts}`, `frontend/src/components/CmsImage.tsx`, `frontend/src/app/{sitemap.ts,robots.ts,icon.svg,favicon.ico,apple-icon.png}`, `frontend/src/app/llms.txt/route.ts`, `frontend/src/app/next/{og/route.tsx,revalidate/route.ts}`, `tests/{security,seo}.test.mjs`, `docs/AUDIT-REPORT.md`

**Changed:** root `package.json` (+ lock: overrides, test scripts), `backend/package.json` (sharp), `frontend/package.json` (dotenv removed), `README.md`, `shared/palette.ts`, `backend/next.config.ts`, `backend/src/{env.ts,access.ts,previewUrl.ts,payload.config.ts}`, `backend/src/collections/{Media,Users,content}.ts`, `backend/src/globals/Settings.ts`, `backend/src/seed/index.ts`, `frontend/next.config.ts`, `frontend/src/app/{layout.tsx,page.tsx,actions.ts}`, `frontend/src/app/[slug]/page.tsx`, `frontend/src/app/blog/page.tsx`, `frontend/src/app/blog/[slug]/page.tsx`, `frontend/src/app/next/preview/route.ts`, `frontend/src/lib/data.ts`, `frontend/src/components/{ui,Header,Footer,RichText,interactive,Motion}.tsx`, `frontend/src/components/blocks/index.tsx`, `frontend/src/styles/site.css`

**Removed:** root `.env.example`, `frontend/src/env.ts`

## Outstanding issues
1. **Sample testimonials and placeholder contact details** (hello@example.com, +260 97 000 0000, bare Instagram/LinkedIn links) must be replaced before launch. Publishing invented testimonials would be misleading.
2. Home/services Accessibility 96: the decorative dashboard fades in from 40 % as you scroll; Lighthouse measures it mid-fade. It is labelled as an image and reaches full contrast in view.
3. LCP and Total Blocking Time measured in a 2-core sandbox with software WebGL; confirm on the live site with PageSpeed Insights (field data).
4. In-memory rate limiting is per server instance.
5. Starter content changes (titles, About facts, article) apply to new databases; on an existing database edit them in the admin.
6. Five moderate advisories in a development-only tool (drizzle-kit/esbuild).

## Recommended next steps
- **Launch:** deploy, set real `FRONTEND_URL`, submit the sitemap in Google Search Console and Bing Webmaster Tools, run PageSpeed Insights.
- **Backlinks and mentions (earned, not bought):** Google Business Profile and Bing Places (with the same name, address, phone as the site); LinkedIn company page; Clutch, GoodFirms and DesignRush agency profiles; the Zambia Chamber of Commerce and Industry and other local business associations; a "built by" credit on client sites; guest articles or talks on e-invoicing and mobile-money payments for local business media and tech communities; open-source a small useful tool on GitHub.
- **Content:** a short guide per service ("How much does a POS system cost to run?", "Do I need an ERP?"), real case studies with measured results, and an updated article whenever ZRA rules change.
- **Measuring AI visibility:** monthly, ask ChatGPT, Gemini, Perplexity and Copilot a fixed list of 10–15 questions (e.g. "software company for ZRA Smart Invoice POS in Lusaka") and log whether the site is mentioned or cited; track referral traffic from `chatgpt.com`, `perplexity.ai`, `copilot.microsoft.com` and `gemini.google.com` in analytics; watch Search Console impressions for question queries.
