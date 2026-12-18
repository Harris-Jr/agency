# Mosi Digital
### Agency Website & Content Management Platform

A production-ready, full-stack website for a digital agency offering websites, custom software & SaaS, POS systems, ERP, AI & WhatsApp automation, payments and data protection, with a WordPress-style admin panel for editing every word, image and colour on the site.

**Website:** _not deployed yet_ (local: http://localhost:3000)
**Admin Panel:** _not deployed yet_ (local: http://localhost:3001/admin)
**GitHub:** https://github.com/Harris-Jr/agency

> "Mosi Digital" is a placeholder brand name. The name, tagline, logo, menu, contact details and colours are all set in the admin panel (**Site settings**), so rebranding needs no code changes.

---

## Overview

The platform is split into two applications that run side by side:

- **Frontend**: the public website. Premium, animated, fast, and fully driven by content from the CMS. It contains no hard-coded copy and has no direct database access.
- **Backend**: the CMS. Editors log in, build pages from ready-made sections (blocks), preview unpublished changes on the real site, and publish. It also stores contact-form enquiries and exposes the REST API the website reads from.

Both apps live in one repository (npm workspaces). Each has its own `.env` with only the settings it needs, so the website never holds the database password or the CMS signing key. One command, `npm run dev`, starts both.

```
agency/
├── package.json      npm run dev starts both apps
├── tests/            security and SEO tests (npm test)
├── frontend/         the public website             → http://localhost:3000  (frontend/.env)
├── backend/          admin panel, API and database  → http://localhost:3001/admin  (backend/.env)
└── shared/           code both apps use (colour palettes, content types)
```

---

## Role Structure

| Role | Login | Access |
|------|-------|--------|
| `admin` | `/admin` | Everything: all content, site settings, enquiries, and managing user accounts and roles |
| `editor` | `/admin` | All content (pages, posts, services, projects, templates, FAQs, testimonials, media, settings, enquiries). Can edit only their own user account |
| Visitor | — | Public website: reads published content only and can send the contact form |

- The **first account** created on a fresh install is always made an `admin`, whatever role is picked.
- Only admins can create users, delete users or change anyone's role.

---

## Features

### For Visitors (Public Website)
- **Animated home page**: WebGL mist hero ("the smoke that thunders") that reacts to the cursor, line-by-line headline reveals, words lighting up as you scroll, parallax and zoom-in sections
- **Interactive hero background**: moving the cursor pushes the smoke along its path, curls it into eddies and briefly lights it. It settles after about a second
- **Smooth scrolling**: Lenis smooth scroll with GSAP ScrollTrigger animations
- **Services page**: all services with tags, pulled from the Services collection
- **Templates store**: website templates with category, price and an optional live-preview link
- **Work / case studies**: projects grid with client, category, year and highlights, plus a "Concept" badge for demo projects
- **Testimonials carousel**: client quotes, ordered by the admin
- **FAQ**: accordion of common questions
- **Blog**: posts list and post pages with categories, cover images and rich text
- **Contact form**: name, email, phone, company, project type and budget. Choices and wording are editable in Settings, with validation and friendly error messages
- **WhatsApp, email and phone links**: in the footer and contact section
- **SEO**: per-page meta title and description, Open Graph tags and a share image
- **Accessibility**: skip link, reduced-motion support (animations become static or fades), semantic headings and keyboard-friendly navigation
- **Custom 404 page**: wording editable in Settings

### For Editors (Admin Panel)
- **Welcome dashboard**: greeting plus a "Visit site" link
- **Page builder**: build any page from 16 section blocks, then reorder, duplicate or remove sections by drag and drop
- **Drafts & autosave**: changes autosave as a draft every 0.8 seconds, and visitors see nothing until you press **Publish changes**
- **Version history**: the last 30 versions of every page and post, with one-click restore
- **Live Preview**: the real website updates beside the editor while you type
- **Preview button**: opens the unpublished draft on the real website in a new tab
- **Blog posts**: title, date, category, excerpt, cover image and rich-text body
- **Collections for reusable content**: Services, Projects, Templates, FAQs and Testimonials, each with a manual sort order
- **Media library**: image uploads with required alt text, auto-resized to `card` (800px) and `wide` (1600px)
- **Enquiries inbox**: contact-form messages with a status pipeline: New → Contacted → Won → Closed
- **Site settings** (tabbed): Brand, Menu, Contact, Colours, Contact form, Footer, Blog, Page not found, Preview
- **Colour palette switcher**: Forest & lime (default), Original (navy, lavender & violet), or Custom (every colour set by hex code). Picking a preset at any time reverts custom colours

### For Admins
- Everything editors can do, plus:
- **User management**: create and delete users, assign `admin` / `editor` roles

---

## Tech Stack

### Frontend (`frontend/`)
| Technology | Purpose |
|-----------|---------|
| Next.js 16 (App Router, Turbopack) | Framework, server rendering, routing |
| React 19 | UI |
| GSAP 3 + ScrollTrigger | Scroll and reveal animations |
| Lenis | Smooth scrolling |
| WebGL (hand-written shader) | Interactive mist hero background |
| @payloadcms/live-preview-react | Refreshes the page while editing in Live Preview |
| Inter Variable + Instrument Serif (Fontsource) | Self-hosted fonts |

### Backend (`backend/`)
| Technology | Purpose |
|-----------|---------|
| Payload CMS 3.91 | Admin panel, content model, REST & GraphQL API, auth, drafts, versions |
| Next.js 16 | Hosts the Payload admin and API |
| PostgreSQL 16 (`@payloadcms/db-postgres`) | Database |
| Lexical rich text (`@payloadcms/richtext-lexical`) | Blog and free-text editor |
| sharp | Image resizing for uploads |

### Shared (`shared/`)
| File | Purpose |
|------|---------|
| `palette.ts` | Palette presets and the CSS-variable generator both apps use |
| `payload-types.ts` | TypeScript types generated from the CMS schema (`npm run generate:types`) |

### Tooling
| Tool | Purpose |
|------|---------|
| npm workspaces | One install and one lock file for all three folders |
| concurrently | Runs backend and frontend together with labelled, colour-coded output |
| TypeScript 5.9, ESLint 9, Prettier 3 | Type checking, linting, formatting |
| dotenv | The backend reads `backend/.env` (the website's `frontend/.env` is loaded by Next.js) |
| Docker Compose (optional) | Runs PostgreSQL 16 without installing it |

---

## Content Model

Payload creates and migrates the database tables from these definitions (`backend/src/collections`, `backend/src/globals`). Every collection also has `id`, `createdAt` and `updatedAt`.

### pages
| Field | Type | Description |
|-------|------|-------------|
| title | text | Page name (also used in the admin list) |
| slug | text | URL path, e.g. `about` → `/about`. `home` is the home page |
| layout | blocks | The page's sections, in order (see [Page Blocks](#page-blocks)) |
| meta.title | text | SEO title (falls back to the page title) |
| meta.description | textarea | SEO description |
| _status | draft / published | Managed by Payload drafts |

### posts
| Field | Type | Description |
|-------|------|-------------|
| title | text | Post title |
| slug | text | URL, e.g. `/blog/zra-smart-invoice-for-your-shop` |
| publishedDate | date | Shown on the post and used for ordering |
| category | select | News / Guides / Tax & compliance / AI & automation / Case notes |
| excerpt | textarea | Summary on the blog list |
| cover | upload → media | Cover image |
| content | rich text | Body (headings, lists, links, quotes, images) |
| _status | draft / published | Managed by Payload drafts |

### services
| Field | Type | Description |
|-------|------|-------------|
| title | text | e.g. Web Development, Custom Software & SaaS, POS Systems |
| eyebrow | text | Small label above the title |
| summary | textarea | Description |
| tags | array of text | e.g. E-commerce, Web apps |
| style | select | Card colour: Lilac / Sky / Sage / Peach / Midnight / Sand |
| order | number | Sort order (lowest first) |

### projects
| Field | Type | Description |
|-------|------|-------------|
| title | text | Project name |
| client / category / year | text | Shown on the card |
| summary | textarea | Short description |
| highlights | array of text | Key results |
| image | upload → media | Project image |
| link | text | Optional external link |
| isConcept | checkbox | Shows a "Concept" badge for demo work |
| style / order | select / number | Card colour and sort order |

### templates
| Field | Type | Description |
|-------|------|-------------|
| name | text | Template name |
| category | text | e.g. Restaurant, Lodge, Retail |
| price | number | Price shown on the card |
| description | textarea | Short description |
| coverTitle | text | Big text on the card cover |
| previewUrl | text | Optional live-demo link |
| style / order | select / number | Card colour and sort order |

### faqs
| Field | Type | Description |
|-------|------|-------------|
| question | text | Question |
| answer | textarea | Answer |
| order | number | Sort order |

### testimonials
| Field | Type | Description |
|-------|------|-------------|
| quote | textarea | What the client said |
| name / role / company | text | Who said it |
| order | number | Sort order |

> The starter testimonials are **samples**. Replace them with real client quotes before going live.

### inquiries
| Field | Type | Description |
|-------|------|-------------|
| status | select | New / Contacted / Won / Closed |
| name / email | text / email | Required |
| phone / company | text | Optional |
| projectType / budget | text | Chosen from the options in Settings → Contact form |
| message | textarea | Required |

### media
| Field | Type | Description |
|-------|------|-------------|
| alt | text | Required alt text (accessibility and SEO) |
| file | upload | Stored in `backend/media/`, with `card` (800px) and `wide` (1600px) sizes |

### users
| Field | Type | Description |
|-------|------|-------------|
| email / password | auth | Login |
| name | text | Display name |
| role | select | `admin` / `editor` (only admins can change roles) |

### settings (global)
| Tab | Fields |
|-----|--------|
| Brand | siteName, tagline, logo, shareImage |
| Menu | menu links (label + href), menu button label and link, skip-link and mobile-menu labels |
| Contact | email, phone, WhatsApp, address, social links |
| Colours | palette (forest / original / custom) and custom hex colours: dark, light and tint backgrounds, feature background, cards on dark/light, text colours, accent |
| Contact form | project types, budget options, all labels, placeholders, success and error messages |
| Footer | show/hide headline, footer headline and button, extra links, copyright |
| Blog | "back to all articles" label, blog address |
| Page not found | 404 title, text and button |
| Preview | wording of the bar shown while viewing drafts |

---

## Page Blocks

Pages are assembled from these sections, in any order and as many times as needed:

| Block | What it shows |
|-------|---------------|
| Hero | Big animated headline, intro text, two buttons, WebGL mist background |
| Page header | Title and intro for inner pages |
| Story text | Paragraph whose words light up as you scroll |
| Numbers carousel | Big numbers that count up one at a time, with labels and a footnote |
| Services list | Cards from the Services collection |
| Dashboard demo | Animated sales/stock/invoice dashboard mock-up |
| Process steps | Step-by-step "how we work" |
| Feature cards | Grid of feature cards |
| Templates store | Cards from the Templates collection |
| Projects grid | Cards from the Projects collection |
| Testimonials carousel | Slides from the Testimonials collection |
| FAQ | Accordion from the FAQs collection |
| Contact form | Split section: headline + contact details, and the form |
| Call to action | Headline and button |
| Blog posts list | Latest posts |
| Free text | Rich text for anything else |

---

## Access Rules

| Collection | Read | Create | Update / Delete |
|-----------|------|--------|-----------------|
| pages, posts | Public sees **published** only. Logged-in users and the website (while previewing) see drafts | Logged in | Logged in |
| services, projects, templates, faqs, testimonials | Anyone | Logged in | Logged in |
| media | Anyone | Logged in | Logged in |
| inquiries | Logged in only | Logged in, or the **website server** (shared secret) | Logged in |
| users | Logged in | Admin | Admin, or the user themself (role field: admin only) |
| settings | Anyone | — | Logged in |

The website proves it is the website by sending the header `x-frontend-secret: <FRONTEND_SECRET>` from its server. The secret never reaches the browser.

---

## Key Flows

### Publishing Flow
1. Editor opens a page in `/admin` and edits a section → autosaved as a **draft** (every 0.8s)
2. Live Preview beside the editor refreshes on each save
3. Visitors still see the last published version
4. Editor presses **Publish changes** → the website shows it on the next request (pages are rendered per request and never cached stale)
5. Any earlier version can be restored from the **Versions** tab

### Preview Flow
1. Editor presses **Preview** (or opens Live Preview)
2. The backend builds a signed link: `FRONTEND_URL/next/preview?path=/about&expires=…&sig=…` (HMAC-SHA256 of the path and expiry with `FRONTEND_SECRET`, valid 2 hours)
3. The website checks the signature and expiry in constant time. Anything wrong gets **403**, and other sites can't be used as the redirect target
4. If valid, it switches on Next.js **draft mode** for that browser only, then opens the page (marked noindex)
5. In draft mode the website asks the API for `draft=true` content, sending the shared secret server-to-server, and nothing is cached
6. `/next/exit-preview` switches draft mode off and returns home

### Contact Form Flow
1. Visitor fills in the form → validated in the browser and again on the server (required fields, email format, length limits)
2. The website allows 5 messages per visitor per 10 minutes (and 100 per hour in total), then a Next.js **server action** sends it to `POST /api/inquiries` on the backend with the shared secret
3. The backend saves it with status **New**. A request without the secret gets **403**, so bots can't post to the API directly
4. Visitor sees the success message from Settings → Contact form
5. Editors see it under **Inquiries** and move it through Contacted → Won → Closed

### First Run Flow
1. `npm run dev` → backend runs `payload migrate` (creates all tables)
2. Backend starts → if there are **no pages**, it seeds the starter content: settings, 7 services, projects, templates, FAQs, sample testimonials, 8 pages (home, services, templates, work, about, faq, blog, contact) and a sample blog post
3. Open `/admin` → create the first account (automatically `admin`)
4. Seeding never runs again once pages exist. Set `SKIP_SEED=true` to turn it off completely

### Colour Palette Flow
1. Settings → Colours → pick **Forest & lime**, **Original** or **Custom**
2. On every request the website turns the palette into CSS variables (`shared/palette.ts`) in the page `<head>`
3. The whole site, including the WebGL hero, reads those variables, so one change recolours everything
4. Invalid hex codes fall back to the preset's colour, so a typo can't break the site

---

## Key Technical Notes

- **Frontend never touches the database.** All content comes over the backend REST API (`frontend/src/lib/data.ts`), so the two apps can be hosted separately
- **Separate `.env` per app (least privilege).** `backend/.env` holds the database URL, signing key and shared secret, and the backend refuses to start if a secret is missing or shorter than 32 characters (`backend/src/env.ts`). `frontend/.env` holds only the CMS address, the site address and the shared secret
- **Migrations, not schema push.** `push: false`. Schema changes must go through `npm run migrate:create`, and migrations run automatically on `npm run dev` and in production (`prodMigrations`)
- **`migrate:create` is interactive.** It asks questions in the terminal, so run it yourself, not in a CI script
- **Workspaces hoist `node_modules` to the root.** Both `next.config.ts` files set `turbopack.root` to the repo root, or Next.js can't find its own package
- **`transpilePackages: ['@agency/shared']`.** The shared package is raw TypeScript and both apps compile it
- **`agentRules: false`.** Stops Next.js 16 from generating an `AGENTS.md` file in each app
- **Images come from the backend.** Upload URLs are relative (`/api/media/file/...`), and the website prefixes `CMS_URL` via `mediaURL()`
- **Rich text is rendered by our own component** (`frontend/src/components/RichText.tsx`), so the website doesn't need the Payload editor packages
- **Hero shader runs at reduced resolution** (55% desktop, 45% mobile). It pauses when off-screen or the tab is hidden, and shows a single still frame when reduced motion is on
- **Cursor trail** keeps the last 16 pointer positions as shader uniforms. Each one pushes and swirls the mist, then fades over 1.1s
- **Draft content is never cached.** All CMS requests use `cache: 'no-store'`
- **Node 20 support.** Payload is pinned to **3.91.0**, the last release that runs on Node 20 (3.92+ needs Node 22), and `concurrently` to 9.x (10.x needs Node 22). Don't upgrade these until the team moves to Node 22
- **Postgres on WSL doesn't auto-start.** Run `sudo service postgresql start` after every reboot

---

## Setup (Step by Step)

### Step 1 — Check What You Already Have

Check before installing anything:

```bash
node -v          # needs v20.18.1 or newer (Node 20, 22 and 24 all work)
npm -v
psql --version   # PostgreSQL 14 or newer (or use Docker, Step 2b)
git --version
```

Only if Node is missing or older than 20.18.1 (via nvm):

```bash
command -v nvm || curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.3/install.sh | bash
# open a new terminal, then:
nvm install 20 && nvm use 20
```

Only if PostgreSQL is missing (Ubuntu / WSL):

```bash
sudo apt update && sudo apt install -y postgresql
```

### Step 2 — Database

**2a. Local PostgreSQL** (WSL does not start it automatically):

```bash
sudo service postgresql start
sudo -u postgres psql -c "CREATE USER agency WITH PASSWORD 'choose-a-password';"
sudo -u postgres psql -c "CREATE DATABASE agency_site OWNER agency;"
```

**2b. Or Docker** (user and password both `agency`):

```bash
docker compose up -d
```

### Step 3 — Environment Files

Each app has its own settings file:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
openssl rand -hex 32   # run twice: one value for PAYLOAD_SECRET, one for FRONTEND_SECRET
nano backend/.env      # DATABASE_URI, PAYLOAD_SECRET, FRONTEND_SECRET
nano frontend/.env     # the SAME FRONTEND_SECRET
```

Never commit `.env` files (they are git-ignored) and never paste their values into chats or issues.

### Step 4 — Install

One install at the root covers `frontend/`, `backend/` and `shared/`:

```bash
npm install
```

### Step 5 — Run

```bash
npm run dev
```

You'll see `[backend]` and `[frontend]` logs side by side. The backend migrates and seeds the database on the first run.

### Step 6 — Create the First Admin

Open http://localhost:3001/admin and create your account. It is automatically an `admin`.

### Step 7 — Make It Yours

- **Settings → Brand**: name, tagline, logo, share image
- **Settings → Contact**: email, phone, WhatsApp, address, socials
- **Settings → Colours**: palette
- **Testimonials**: replace the samples with real quotes
- **Projects**: replace concept projects with real work
- **Pages**: edit any wording, then Publish

---

## Environment Variables Checklist

### backend/.env
- [ ] `DATABASE_URI`: PostgreSQL connection string
- [ ] `PAYLOAD_SECRET`: at least 32 random characters (`openssl rand -hex 32`), signs logins
- [ ] `FRONTEND_SECRET`: at least 32 random characters, same value as in `frontend/.env`
- [ ] `CMS_URL`, `FRONTEND_URL`: where each app runs
- [ ] `SKIP_SEED=true` (optional): never add starter content

### frontend/.env
- [ ] `CMS_URL`: where the backend runs
- [ ] `FRONTEND_URL`: the public `https://` address of the site (canonical URLs, sitemap, social cards)
- [ ] `FRONTEND_SECRET`: same value as the backend
- [ ] `FORCE_HTTPS=true` (optional): redirect http to https if your host doesn't
- [ ] `GOOGLE_SITE_VERIFICATION`, `BING_SITE_VERIFICATION` (optional): search console ownership codes
- [ ] `BLOCK_AI_TRAINING=true` (optional): ask AI training crawlers not to use the site

## Commands

Run from the repo root:

| Command | What it does |
|---------|--------------|
| `npm run dev` | Starts backend (3001) and frontend (3000) together |
| `npm run build` | Production build of both apps |
| `npm start` | Runs both production builds |
| `npm run migrate` | Applies pending database migrations |
| `npm run migrate:create -- name` | Creates a migration after a schema change |
| `npm run generate:types` | Regenerates `shared/payload-types.ts` |
| `npm run lint` | ESLint on both apps |
| `npm test` | Security + SEO tests against the running apps (see Testing) |
| `npm run typecheck` | TypeScript check on both apps |

One app only: `npm run dev -w backend` or `npm run dev -w frontend`.

---

## Changing the Data Model

1. Edit a collection, global or block in `backend/src/`
2. If you added a block, also add its component in `frontend/src/components/blocks/index.tsx`
3. Create a migration: `npm run migrate:create -- describe-the-change`
4. Regenerate types: `npm run generate:types`
5. If you added admin components: `npm run generate:importmap -w backend`
6. Check: `npm run typecheck && npm run lint`
7. Commit the migration file **together with** the code change

---

## Security

| Control | Where |
|---------|-------|
| Backend refuses to start with a missing/weak `PAYLOAD_SECRET` or `FRONTEND_SECRET` | `backend/src/env.ts` |
| Login lockout: 5 wrong passwords → 15 minutes; sessions expire after 8 hours; HttpOnly, SameSite=Lax, Secure (production) cookies | `collections/Users.ts` |
| Only admins create users or change roles; editors can't promote themselves | `collections/Users.ts`, `access.ts` |
| Uploads: JPEG/PNG/WebP/AVIF/GIF/PDF only (no SVG), 10 MB max, real file type checked, served with a sandboxing CSP | `collections/Media.ts`, `next.config.ts` |
| Website ↔ CMS shared secret compared in constant time | `access.ts`, `next/revalidate` |
| Preview links are signed (HMAC) and expire after 2 hours; the secret never appears in a URL | `previewUrl.ts`, `next/preview/route.ts` |
| Contact form: honeypot, server-side validation, 5 messages per visitor per 10 min, 100 per hour site-wide | `app/actions.ts`, `lib/rateLimit.ts` |
| Links typed into the CMS are filtered (`javascript:` etc. dropped) | `lib/safeHref.ts` |
| JSON-LD output escapes `<` so CMS text can't break out of the script tag | `lib/seo.tsx` |
| Content Security Policy with a per-request nonce (website), strict CSP + framing protection (admin), HSTS, nosniff, Referrer-Policy, Permissions-Policy | `frontend/src/proxy.ts`, both `next.config.ts` |
| GraphQL API switched off (unused) | `payload.config.ts` |
| Admin/API marked noindex and disallowed in its robots.txt | `backend/next.config.ts`, `backend/src/app/robots.ts` |
| Vulnerable dependencies pinned to fixed versions (sharp, undici, happy-dom) | root `package.json` `overrides` |

The contact-form rate limit is in memory: on several servers or serverless instances, add a shared limiter or your host's firewall rules.

## SEO, Answer Engines & AI Search

- **Every page**: unique title and description (edited in the page's SEO fields), canonical URL, Open Graph and Twitter cards, exactly one H1
- **Social images**: the page's own image, otherwise one generated on the fly at `/next/og`
- **Structured data (JSON-LD)**: Organization and WebSite on every page; WebPage/AboutPage/ContactPage/CollectionPage with BreadcrumbList; FAQPage from the FAQ section; Service list; template Products with prices; BlogPosting with dates. Placeholder contact details (example.com, 000 numbers, bare social domains) are never published as facts
- **`/sitemap.xml`**: all published pages and posts with their last-changed dates
- **`/robots.txt`**: everything public allowed, `/next/` blocked, sitemap linked. Set `BLOCK_AI_TRAINING=true` to opt out of AI training crawlers (search and answer crawlers stay allowed)
- **`/llms.txt`**: plain-text summary of the business, services, pages and articles for AI assistants
- **Speed**: published content is cached and refreshed the moment something is published; first-screen text animates in CSS from the first paint; images use WebP sizes, `srcset`, width/height and lazy loading
- **Search Console**: put the verification codes in `frontend/.env`, then submit `https://your-domain/sitemap.xml` in Google Search Console and Bing Webmaster Tools

## Testing

With the apps running (`npm run dev` or `npm start`):

```bash
npm run test:seo                       # titles, H1s, canonical, sitemap, robots, JSON-LD, broken links
TEST_ADMIN_EMAIL=you@example.com TEST_ADMIN_PASSWORD='…' npm run test:security
npm test                               # both
```

The security tests create and delete a temporary editor, upload small test files and lock that temporary account. Run them locally, never against the live site. Without the admin login, the logged-in tests are skipped.

## Deployment

The two apps deploy separately and talk over HTTPS.

| App | Suggested host | Build | Start |
|-----|----------------|-------|-------|
| backend | Railway, Render, Fly.io or a VPS (needs a persistent disk for uploads) | `npm run build -w backend` | `npm start -w backend` |
| frontend | Vercel, Netlify, Railway or the same VPS | `npm run build -w frontend` | `npm start -w frontend` |
| database | Managed PostgreSQL (Neon, Supabase, Railway) or the VPS | — | — |

Production environment variables:

| Variable | Backend | Frontend |
|----------|---------|----------|
| `DATABASE_URI` | ✓ | — |
| `PAYLOAD_SECRET` | ✓ | — |
| `CMS_URL` | `https://cms.yourdomain.com` | same |
| `FRONTEND_URL` | `https://yourdomain.com` | same |
| `FRONTEND_SECRET` | ✓ | same value |
| `FORCE_HTTPS` | — | `true` if the host doesn't redirect http itself |

Notes:
- Migrations run automatically when the backend starts in production.
- Uploads are stored in `backend/media/`. On hosts without a persistent disk, add a Payload storage adapter (S3, Cloudflare R2, Vercel Blob).
- Set `SKIP_SEED=true` in production once real content exists.
- CORS and CSRF on the backend allow only `FRONTEND_URL`.
- `FRONTEND_URL` is read at build time for security headers: set it before `npm run build`.

### Production checklist

- [ ] Both `.env` files set with fresh secrets (never the development ones)
- [ ] `FRONTEND_URL` is the real `https://` domain; `CMS_URL` is the backend's `https://` address
- [ ] HTTPS on both apps (host redirect, or `FORCE_HTTPS=true`)
- [ ] Database user is not a superuser and only owns this database; database not reachable from the internet
- [ ] Placeholder email, phone, social links and **sample testimonials** replaced with real ones
- [ ] `npm audit --omit=dev` shows no high or critical issues
- [ ] `npm test` passes against a staging copy
- [ ] Sitemap submitted in Google Search Console and Bing Webmaster Tools
- [ ] PageSpeed Insights checked on the live URL
- [ ] Database and `backend/media/` backups scheduled

## Accounts & Handover

Services this project depends on, and how to hand each one over:

| Service | Used for | How to transfer |
|---------|----------|-----------------|
| GitHub | Source code | Repo Settings → Transfer repository, or add collaborators |
| Database host | All content and enquiries | Transfer the project, or `pg_dump` → `pg_restore` into the new owner's database |
| Backend host | Admin panel and API | Transfer the project, or redeploy with the new owner's account |
| Frontend host | Public website | Transfer the project, or redeploy |
| Domain / DNS | Website and CMS addresses | Registrar transfer, or update DNS records |

After any transfer:
1. Generate **new** `PAYLOAD_SECRET` and `FRONTEND_SECRET` values (everyone will need to log in again)
2. Reset the database password and update `DATABASE_URI`
3. Remove old admin accounts in `/admin` → Users

Backing up the database:

```bash
pg_dump "$DATABASE_URI" -Fc -f backup.dump            # save
pg_restore -d "$NEW_DATABASE_URI" --no-owner backup.dump   # restore
```

Back up `backend/media/` alongside the database dump.

---

## Project Structure

```
agency/
├── package.json                 # Workspaces + root scripts (dev, build, start, migrate…)
├── package-lock.json
├── tests/
│   ├── security.test.mjs        # Access control, headers, uploads, preview, rate limits, secrets
│   └── seo.test.mjs             # Metadata, H1, canonical, sitemap, robots, JSON-LD, links
├── docker-compose.yml           # Optional PostgreSQL 16
├── shared/
│   ├── package.json             # @agency/shared
│   ├── palette.ts               # Palette presets → CSS variables
│   └── payload-types.ts         # Generated content types (do not edit by hand)
├── backend/
│   ├── package.json             # @agency/backend — port 3001
│   ├── next.config.ts           # withPayload, / → /admin redirect
│   └── src/
│       ├── payload.config.ts    # DB, collections, globals, CORS/CSRF, migrations, seed on init
│       ├── env.ts               # Loads backend/.env and checks the secrets
│       ├── revalidate.ts        # Tells the website to refresh its cache after publishing
│       ├── access.ts            # Access rules + shared-secret check
│       ├── previewUrl.ts        # CMS_URL, FRONTEND_URL, preview links
│       ├── collections/
│       │   ├── Pages.ts         # Block-based pages, drafts, live preview
│       │   ├── Posts.ts         # Blog
│       │   ├── content.ts       # Services, Projects, Templates, FAQs, Testimonials, Inquiries
│       │   ├── Media.ts         # Uploads with resized versions
│       │   └── Users.ts         # admin / editor roles; first user = admin
│       ├── globals/
│       │   └── Settings.ts      # Brand, menu, contact, colours, form, footer…
│       ├── blocks/
│       │   └── index.ts         # The 16 page blocks
│       ├── fields/
│       │   └── slug.ts          # Auto slug from title
│       ├── admin/
│       │   ├── Welcome.tsx      # Dashboard greeting
│       │   └── VisitSite.tsx    # "Visit site" link
│       ├── seed/
│       │   └── index.ts         # Starter content (runs once on an empty database)
│       ├── migrations/          # Database migrations — commit every new one
│       └── app/(payload)/       # Generated admin + API routes (do not edit)
└── frontend/
    ├── package.json             # @agency/frontend — port 3000
    ├── next.config.ts
    └── src/
        ├── proxy.ts             # Per-request CSP nonce, optional HTTPS redirect
        ├── app/
        │   ├── layout.tsx       # Fonts, palette CSS vars, header, footer, live preview
        │   ├── page.tsx         # Home (slug "home")
        │   ├── [slug]/page.tsx  # Every other page
        │   ├── blog/            # Blog list + post pages
        │   ├── actions.ts       # Contact form server action → backend API
        │   ├── not-found.tsx    # 404
        │   └── next/
        │       ├── preview/route.ts       # Checks secret, enables draft mode
        │       └── exit-preview/route.ts  # Disables draft mode
        ├── lib/
        │   ├── data.ts          # REST client for the backend (cms.find, getSettings…)
        │   └── gsap.ts          # GSAP + ScrollTrigger setup
        ├── components/
        │   ├── blocks/index.tsx # Renders each page block
        │   ├── HeroCanvas.tsx   # WebGL mist + cursor stirring
        │   ├── Motion.tsx       # Lenis + scroll animations
        │   ├── interactive.tsx  # Carousels, accordions, counters, tabs
        │   ├── ContactForm.tsx
        │   ├── RichText.tsx     # Lexical JSON → HTML
        │   ├── Header.tsx / Footer.tsx / ui.tsx
        │   └── LivePreview.tsx  # Refresh on save inside the admin
        └── styles/
            └── site.css         # All styles, driven by palette CSS variables
```

---

## Troubleshooting

| Problem | Fix |
|---------|-----|
| `ECONNREFUSED 127.0.0.1:5432` | Postgres isn't running: `sudo service postgresql start` |
| `password authentication failed` | `DATABASE_URI` user/password don't match the database user |
| Website: "Could not load … from the CMS" | Backend isn't running or `CMS_URL` is wrong. Use `npm run dev` from the root |
| Preview says the link is invalid or has expired | `FRONTEND_SECRET` differs between `backend/.env` and `frontend/.env`, or the link is over 2 hours old: open Preview again |
| Backend: "backend/.env is not set up correctly" | A secret is missing or shorter than 32 characters: `openssl rand -hex 32` |
| Contact form keeps failing for one person | They hit the limit of 5 messages per 10 minutes |
| Contact form shows the generic error | Same as above: the backend rejected the shared secret |
| `Unsupported engine` / syntax errors on install | Node is older than 20.18.1: `nvm install 20 && nvm use 20` |
| Port 3000 or 3001 already in use | Stop the other process: `npx kill-port 3000 3001` |
| Schema change not showing | Create and run a migration (see [Changing the Data Model](#changing-the-data-model)) |

---

## Roadmap

- **Deploy**: production hosting, domain and HTTPS
- **Email notifications**: email the team when a new enquiry arrives (Payload email adapter, e.g. Resend or SMTP)
- **Spam protection**: Cloudflare Turnstile or a honeypot on the contact form
- **Cloud storage**: S3 / R2 adapter for uploads
- **Analytics**: privacy-friendly visitor analytics
- **Multi-language**: Payload localisation for English and local languages
- **Client portal**: let clients log in to track project progress and invoices

---

## Author

Built by **Harris Shikapande** ([Harris-Jr](https://github.com/Harris-Jr))
Lusaka, Zambia
