# Mosi Digital: agency website with a WordPress-style CMS

A premium agency website (Next.js) with a built-in admin (Payload CMS) on **PostgreSQL**.
You log in at `/admin`, edit any page, watch it change live, and press **Publish changes**.

**Nothing is hardcoded.** Every word, number, price, button label, form placeholder, footer
column and 404 message comes from the database and can be edited in the admin. The first start
fills the database with starter content (the "seed").

| Piece | Version |
| --- | --- |
| Node.js | 22 LTS (22.23.5 or newer) |
| Next.js | 16.4.6 |
| React | 19.2.9 |
| Payload CMS | 3.96.0 |
| Database | PostgreSQL 16 via `@payloadcms/db-postgres` 3.96.0 |
| Animation | GSAP 3.15.1, Lenis 1.3.30, original WebGL hero |

"Mosi Digital" is a placeholder brand name. Change it in **Admin → Site settings**.

> **About Prisma:** Payload's official database adapters are Postgres and SQLite (both through
> Drizzle) and MongoDB. Payload cannot run on Prisma. If you later build a separate app (for example a
> POS backend) and want Prisma for it, point Prisma at its own Postgres schema or database rather
> than at Payload's tables.

---

## 1. Set up on WSL (Ubuntu)

> Keep the project inside your Linux home folder (e.g. `~/projects`), **not** under `/mnt/c/...`.
> Windows drives are slow inside WSL.

### Node 22
```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.3/install.sh | bash
source ~/.bashrc
nvm install 22 && nvm use 22
```

### PostgreSQL (pick one)

**A. Install it in WSL**
```bash
sudo apt update && sudo apt install -y postgresql
sudo service postgresql start
sudo -u postgres psql -c "CREATE USER agency WITH PASSWORD 'agency' CREATEDB;"
sudo -u postgres psql -c "CREATE DATABASE agency_site OWNER agency;"
```
WSL does not start services automatically, so run `sudo service postgresql start` after each restart.

**B. Or use Docker** (Docker Desktop with WSL integration)
```bash
docker compose up -d
```

### Run the site
```bash
mkdir -p ~/projects && cd ~/projects
unzip /mnt/c/Users/<you>/Downloads/agency-site.zip
cd agency-site
cp .env.example .env        # then set PAYLOAD_SECRET (see below)
npm install
npm run dev
```

`npm run dev` first creates the database tables (migrations). The first time the site starts, it
fills the database with starter content. Open **http://localhost:3000**.

Generate a secret for `.env` with `openssl rand -hex 32`.

## 2. Create your admin login

Go to **http://localhost:3000/admin**. The first screen creates the first user, who is
automatically an **Admin**. Add more people under **Admin → Users**: an *Editor* can change all
content, and only an *Admin* can manage users.

## 3. Editing, like WordPress

| WordPress | Here |
| --- | --- |
| Dashboard "At a glance" | The **Welcome back** panel with shortcuts: view site, edit home, new page, inquiries |
| "Visit site" | **Visit site ↗** link at the bottom of the admin sidebar |
| Pages → Edit | **Pages** → choose a page → *Sections* tab. Add, remove and drag sections |
| Preview | The **eye icon** next to *Publish changes* opens **Live Preview**: the real page beside the editor, updating as you type, with phone, tablet and desktop sizes |
| Preview in a new tab | The **arrow icon** next to the eye opens the draft as a full page |
| Save draft / Publish | Edits autosave as a **draft**. Visitors only see them after **Publish changes** |
| Revisions | **Versions** tab, where you can restore any earlier version |
| Posts | **Blog posts** (the blog page itself is the page with slug `blog`) |
| Media library | **Media** |
| Settings / Menus / Customizer | **Admin → Site settings**: brand, colours, currency, menu, contact details, contact form wording, footer, 404 page |

Each page ends with **Let's build what's next** beside the contact form. The form's options and
wording (project types, budgets, labels, messages) are set once under **Site settings → Contact form**.
The footer's own big headline is off by default so it doesn't repeat; turn it on under
**Site settings → Footer**.

Other content lives in **Services**, **Projects**, **FAQs**, **Testimonials**,
**Store → Website templates** (prices in Kwacha) and **Leads → Project inquiries** (contact form messages).

### Sections you can add to any page
Hero (animated mist background) · Page header · Story text (words light up as you scroll) ·
Testimonials carousel · Numbers carousel · Services list · Dashboard demo · Process steps · Feature cards · Templates store · Projects
grid · FAQ · Contact form · Call to action · Blog posts list · Free text.

Each section has a **Theme** colour. Neighbouring sections blend into each other, so the page
morphs colour as visitors scroll. Small interface words (button text, form labels, placeholders,
error messages) are under **Button & label wording** inside each section.

The **slug** is a page's address: `about` → `/about`. The page with slug `home` is the front page.

## 4. Colours

**Admin → Site settings → Colours** sets the colours for the whole site, including the hero background:

- **Forest & lime** (default): black-green with neon lime, used for both the dark and the light sections.
- **Original**: the first navy, lavender and violet look. Switch back to it with one click.
- **Custom**: set every colour yourself as hex codes (e.g. `#BEDA46`). Invalid values are rejected.

Sections use five colour slots: *Dark*, *Light*, *Tint A*, *Tint B* and *Feature*. Each palette fills
all five, so pages keep their light/dark rhythm in every palette. Keep "Accent text on light" dark
enough to read on light backgrounds: neon lime is great for buttons but too pale for text.

## 5. Motion

Built on Apple's fluid-interface guidance and Emil Kowalski's design-engineering rules:

- Smooth, weighted scrolling (Lenis) on desktop; phones keep native scrolling.
- Headlines slide up line by line from behind a mask; other content rises out of a soft blur.
- The hero background is original: mist rising through deep navy with a soft curtain of falling
  light, after Mosi-oa-Tunya ("the smoke that thunders"). It runs on the graphics card at reduced
  resolution, is lighter on phones, and pauses when off-screen or in a background tab.
- The dashboard tilts up and grows, tied 1:1 to the scroll. Its digits roll and its charts draw in.
- Testimonials (and the optional numbers carousel) show one at a time, switch automatically with
  progress dots, and pause on hover or when off-screen.
- Buttons respond on press (`scale(0.97)`). Hover effects only apply on devices with a mouse.
- Animations use strong ease-out curves and only move `transform`, `opacity` and `filter`.
- **Reduce motion** turns everything into simple fades. **Reduce transparency** makes glass
  surfaces solid. **Increase contrast** strengthens borders and text.

## 6. Before going live

- **Replace placeholder content.** The email, phone and WhatsApp number are placeholders. The three
  projects are marked *Concept*. The three testimonials are clearly labelled **samples**: replace
  them with real client words in **Testimonials**, or delete them. The carousel hides itself when
  there are none.
- Set a long random `PAYLOAD_SECRET` and your real `NEXT_PUBLIC_SERVER_URL` in `.env`.
- **Email:** contact form messages are saved under *Project inquiries*. To also receive them by
  email, add a Payload email adapter (e.g. `@payloadcms/email-nodemailer`).
- Back up Postgres (`pg_dump`) and the `media/` folder.

## 7. Production

```bash
npm run build
npm start
```
`npm start` applies any pending migrations automatically. Any server with Node 22 and Postgres
works (for example a VPS with PM2 and Nginx, or a managed Postgres such as Neon or Supabase).

## 8. Changing the content structure (developers)

The database schema lives in `src/cms/migrations`. After you add or change collections, fields or
sections:

```bash
npm run migrate:create my-change   # writes a migration from your changes (answer "create" when asked)
npm run migrate                    # applies it (npm run dev also does this on start)
npm run generate:types             # refreshes TypeScript types
npm run generate:importmap         # needed after adding admin components
```

## Project structure

One app: the website, the admin (CMS) and the API all run from the same `npm run dev`.
Payload CMS lives inside Next.js, so there's one server to host and no API wiring between them.

```
src/
├── app/                     Next.js routes (Next requires these to live here)
│   ├── (frontend)/          Website pages: home, [slug], blog, preview routes, contact form action
│   └── (payload)/           Admin panel and REST/GraphQL API (generated by Payload; no need to edit)
│
├── frontend/                Everything visitors see
│   ├── components/          Header, Footer, contact form, motion, WebGL hero
│   │   └── blocks/          One component per page section (hero, services, FAQ…)
│   ├── lib/                 Data fetching from the CMS (data.ts) and GSAP setup
│   └── styles/site.css      All website styles
│
├── cms/                     Backend: content model, database and admin
│   ├── payload.config.ts    CMS configuration (Postgres, admin, live preview)
│   ├── collections/         Pages, Blog posts, Services, Projects, Templates, FAQs, Testimonials, Inquiries, Media, Users
│   ├── globals/             Site settings (brand, colours, menu, contact form, footer…)
│   ├── blocks/              Page sections editors can add, and their fields
│   ├── fields/  access.ts   Reusable fields and who-can-do-what rules
│   ├── admin/               Admin shortcuts (Welcome panel, Visit site)
│   ├── seed/                Starter content (only runs on an empty database)
│   ├── migrations/          Database schema history
│   └── payload-types.ts     Generated TypeScript types
│
└── shared/                  Used by both sides: colour palettes, preview URLs
```

## Troubleshooting

- **`ECONNREFUSED 127.0.0.1:5432`:** Postgres is not running. Run `sudo service postgresql start` or `docker compose up -d`.
- **`password authentication failed`:** check `DATABASE_URI` in `.env`.
- **`sharp` errors after copying `node_modules` from Windows:** delete `node_modules` and run `npm install` inside WSL.
- **Port 3000 busy:** `PORT=3005 npm run dev`, and set `NEXT_PUBLIC_SERVER_URL=http://localhost:3005`.
- **Fresh starter content:** drop and recreate the database, then run `npm run dev`.
- **Turn off the starter content:** set `SKIP_SEED=true` in `.env`.
