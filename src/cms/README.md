# CMS (backend)

The content model, database and admin panel (Payload CMS on PostgreSQL).

- `payload.config.ts`: wires everything together.
- `collections/`: content types editors manage (pages, posts, services…).
- `globals/Settings.ts`: one-off site settings (brand, colours, menu, contact form, footer).
- `blocks/`: the sections editors can add to a page. Each has a matching component in `src/frontend/components/blocks`.
- `access.ts`: who can read and edit what.
- `seed/`: starter content, only loaded into an empty database.
- `migrations/`: database schema. After changing fields, run `npm run migrate:create <name>`.
- `payload-types.ts`: generated with `npm run generate:types`. Don't edit by hand.
