import './env' // loads the project's .env first
import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { buildConfig, type CollectionConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { Pages } from './collections/Pages'
import { Posts } from './collections/Posts'
import { Faqs, Inquiries, Projects, Services, Templates, Testimonials } from './collections/content'
import { Settings } from './globals/Settings'
import { migrations } from './migrations'
import { seed } from './seed'
import { cmsURL, frontendURL } from './previewUrl'
import { afterChangeRefresh, afterDeleteRefresh, globalAfterChangeRefresh } from './revalidate'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const withRefresh = (c: CollectionConfig): CollectionConfig => ({
  ...c,
  hooks: {
    ...c.hooks,
    afterChange: [...(c.hooks?.afterChange ?? []), afterChangeRefresh],
    afterDelete: [...(c.hooks?.afterDelete ?? []), afterDeleteRefresh],
  },
})

export default buildConfig({
  serverURL: cmsURL,
  // The website (frontend app) calls this API from another address.
  cors: [frontendURL],
  csrf: [frontendURL],
  admin: {
    user: Users.slug,
    // Admin component paths below are relative to src/
    importMap: { baseDir: path.resolve(dirname) },
    meta: { titleSuffix: ' · Site admin' },
    components: {
      // WordPress-style shortcuts: "Visit site" in the sidebar and a welcome panel on the dashboard.
      afterNavLinks: ['/admin/VisitSite#VisitSite'],
      beforeDashboard: ['/admin/Welcome#Welcome'],
    },
    livePreview: {
      breakpoints: [
        { label: 'Phone', name: 'phone', width: 390, height: 844 },
        { label: 'Tablet', name: 'tablet', width: 820, height: 1180 },
        { label: 'Desktop', name: 'desktop', width: 1440, height: 900 },
      ],
    },
  },
  // Public content refreshes the website's cache when it changes (enquiries and users are private).
  collections: [Pages, Posts, Services, Projects, Faqs, Testimonials, Templates, Media].map(withRefresh).concat([Inquiries, Users]),
  globals: [Settings].map((g) => ({
    ...g,
    hooks: { ...g.hooks, afterChange: [...(g.hooks?.afterChange ?? []), globalAfterChangeRefresh] },
  })),
  editor: lexicalEditor(),
  // env.ts refuses to start without a strong PAYLOAD_SECRET, so this is never empty.
  secret: process.env.PAYLOAD_SECRET as string,
  // Largest file an editor can upload (10 MB). Bigger requests are rejected before they are stored.
  upload: { limits: { fileSize: 10 * 1024 * 1024 } },
  // Nothing uses the GraphQL API (the admin and the website use REST), so it is switched off.
  graphQL: { disable: true },
  // Wrong passwords and refused requests are normal: log them as one line, not a full stack trace.
  loggingLevels: { AuthenticationError: 'info', LockedAuth: 'warn', Forbidden: 'info' },
  // Types are shared with the website through ../shared
  typescript: { outputFile: path.resolve(dirname, '../../shared/payload-types.ts') },
  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URI || '' },
    // The schema comes from src/migrations in dev and production alike.
    // After changing collections or blocks: `npm run migrate:create <name>`, then `npm run migrate`.
    push: false,
    migrationDir: path.resolve(dirname, 'migrations'),
    prodMigrations: migrations,
  }),
  sharp,
  plugins: [],
  onInit: async (payload) => {
    if (process.env.SKIP_SEED !== 'true') await seed(payload)
  },
})
