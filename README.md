# Mosi Digital

The agency website and its CMS, in one repository. One command starts everything.

```
agency/
├── package.json      npm run dev starts both apps
├── .env              one settings file for both apps (copy .env.example)
├── frontend/         the public website             → http://localhost:3000
├── backend/          admin panel, API and database  → http://localhost:3001/admin
└── shared/           code both apps use (colour palettes, content types)
```

- **frontend/** is a Next.js site. It has no database access: it reads all content from the backend's API.
- **backend/** is Payload CMS on PostgreSQL. You log in, edit pages, preview them on the real site and publish.
  Database changes live in `backend/src/migrations/` and run automatically when the backend starts.
- **shared/** holds the palette presets and the content types generated from the CMS, so both apps agree on the data.

## Requirements

Check what you already have before installing anything:

```bash
node -v     # needs v22 or newer
npm -v
psql --version   # PostgreSQL 14 or newer (or use Docker, see below)
```

Only if Node is missing or older than 22 (using nvm):

```bash
command -v nvm || curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.3/install.sh | bash
# open a new terminal, then
nvm install 22 && nvm use 22
```

Only if PostgreSQL is missing (Ubuntu / WSL):

```bash
sudo apt update && sudo apt install -y postgresql
```

## First-time setup

1. **Start PostgreSQL** (WSL does not start it automatically):

   ```bash
   sudo service postgresql start
   ```

2. **Create a database and user**, unless you already have one. Pick your own password:

   ```bash
   sudo -u postgres psql -c "CREATE USER agency WITH PASSWORD 'choose-a-password';"
   sudo -u postgres psql -c "CREATE DATABASE agency_site OWNER agency;"
   ```

   Prefer Docker? `docker compose up -d` runs Postgres 16 with user/password `agency`/`agency`.

3. **Create your settings file** and fill it in:

   ```bash
   cp .env.example .env
   openssl rand -hex 32   # run twice: one value for PAYLOAD_SECRET, one for FRONTEND_SECRET
   ```

   `.env` is git-ignored. Never commit it.

4. **Install everything** (one install at the root covers all three folders):

   ```bash
   npm install
   ```

5. **Run it:**

   ```bash
   npm run dev
   ```

   The backend applies migrations, then fills in the starter content on the first run.
   Open http://localhost:3001/admin to create your admin account, and http://localhost:3000 to see the site.

## Commands (run from the root)

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the backend (3001) and the frontend (3000) together |
| `npm run build` | Production build of both apps |
| `npm start` | Runs both production builds |
| `npm run migrate` | Applies database migrations |
| `npm run migrate:create -- name` | Creates a migration after you change a collection or block |
| `npm run generate:types` | Regenerates `shared/payload-types.ts` after schema changes |
| `npm run lint` / `npm run typecheck` | Checks both apps |

To work on one app only: `npm run dev -w backend` or `npm run dev -w frontend`.

## Editing content

- **Pages** are built from blocks (hero, services, testimonials, FAQ, contact form and more). Add, reorder or hide blocks, then **Publish changes**.
- **Preview / Live Preview** shows unpublished edits on the real site. The backend opens the frontend with `FRONTEND_SECRET`, which switches on draft viewing for your browser only.
- **Settings** holds the site name, menu, footer, contact details and **colour palette** (Forest, Original or Custom). Pick Forest or Original at any time to revert custom colours.
- **Inquiries** collects contact-form messages. The public can send one (through the website only) but cannot read them.

## Changing the data model

1. Edit a collection, global or block in `backend/src/`.
2. `npm run migrate:create -- describe-the-change`
3. `npm run generate:types`
4. Commit the new migration file together with the code.

## Deploying

The two apps deploy separately and talk over HTTPS. On the backend set `CMS_URL` to its public address and `FRONTEND_URL` to the website's address. On the frontend set the same two values and the same `FRONTEND_SECRET`. Uploaded images are stored in `backend/media/`. On hosts without a persistent disk, switch to a storage adapter (S3, R2 and similar).
