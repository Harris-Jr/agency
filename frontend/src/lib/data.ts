import type { Config, Page, Setting } from '@agency/shared/types'
import { draftMode } from 'next/headers'
import { cache } from 'react'

/*
 * The website's connection to the backend (CMS) API.
 * Everything the site shows is fetched from the backend's REST API on each request,
 * so a change published in the admin appears immediately.
 */

export type LayoutBlock = NonNullable<Page['layout']>[number]
export type BlockOf<T extends LayoutBlock['blockType']> = Extract<LayoutBlock, { blockType: T }>

type Collections = Config['collections']
type Slug = keyof Collections

/** Cache label for everything read from the CMS. */
export const CMS_CACHE_TAG = 'cms'

/** Where the backend runs (admin + API). */
export const cmsURL = (process.env.CMS_URL || 'http://localhost:3001').replace(/\/$/, '')
/** Where this website runs. */
export const siteURL = (process.env.FRONTEND_URL || 'http://localhost:3000').replace(/\/$/, '')

/** Our private key to the backend: lets the site read drafts while previewing and send form messages. */
const secretHeader = (): Record<string, string> =>
  process.env.FRONTEND_SECRET ? { 'x-frontend-secret': process.env.FRONTEND_SECRET } : {}

export const isDraft = async () => (await draftMode()).isEnabled

/** Turns { slug: { equals: 'home' } } into where[slug][equals]=home */
function flatten(value: unknown, prefix: string, out: URLSearchParams) {
  if (value !== null && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) flatten(v, `${prefix}[${k}]`, out)
  } else if (value !== undefined) {
    out.append(prefix, String(value))
  }
}

async function request<T>(path: string, params: Record<string, unknown> = {}, draft = false): Promise<T> {
  const qs = new URLSearchParams()
  for (const [k, v] of Object.entries(params)) {
    if (k === 'where') flatten(v, 'where', qs)
    else if (v !== undefined) qs.append(k, String(v))
  }
  if (draft) qs.append('draft', 'true')
  const query = qs.toString()
  // Published content is cached (fast pages, little load on the CMS). The CMS clears the cache the moment
  // something is published (see backend/src/revalidate.ts), and the 10-minute limit is only a safety net.
  // Drafts (previews) are never cached.
  const res = await fetch(`${cmsURL}/api/${path}${query ? `?${query}` : ''}`, {
    ...(draft ? { cache: 'no-store' as const } : { next: { revalidate: 600, tags: [CMS_CACHE_TAG] } }),
    headers: draft ? secretHeader() : {},
  })
  if (!res.ok) {
    throw new Error(`Could not load ${path} from the CMS at ${cmsURL} (HTTP ${res.status}). Is the backend running?`)
  }
  return res.json() as Promise<T>
}

type FindArgs<S extends Slug> = {
  collection: S
  where?: Record<string, unknown>
  sort?: string
  limit?: number
  depth?: number
  draft?: boolean
}

/** Same shape as Payload's local API, but over HTTP to the backend. */
export const cms = {
  find<S extends Slug>({ collection, draft, ...params }: FindArgs<S>) {
    return request<{ docs: Collections[S][]; totalDocs: number }>(String(collection), params, draft)
  },
  async count({ collection }: { collection: Slug }) {
    const res = await request<{ totalDocs: number }>(`${String(collection)}/count`)
    return { totalDocs: res.totalDocs }
  },
  findGlobal({ slug, depth }: { slug: 'settings'; depth?: number }) {
    return request<Setting>(`globals/${slug}`, { depth })
  },
  /** Sends a new document to the backend (used by the contact form). */
  async create<S extends Slug>({ collection, data }: { collection: S; data: Partial<Collections[S]> }) {
    const res = await fetch(`${cmsURL}/api/${String(collection)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...secretHeader() },
      body: JSON.stringify(data),
      cache: 'no-store',
    })
    if (!res.ok) throw new Error(`The CMS refused the ${String(collection)} (HTTP ${res.status})`)
    return res.json()
  },
}

/** Uploaded files are served by the backend, so their addresses need its domain in front. */
export const mediaURL = (url?: string | null) =>
  !url ? null : /^https?:\/\//.test(url) ? url : `${cmsURL}${url}`

export const getSettings = cache(async (): Promise<Setting> => cms.findGlobal({ slug: 'settings', depth: 1 }))

export const getPageBySlug = cache(async (slug: string) => {
  const draft = await isDraft()
  const res = await cms.find({ collection: 'pages', where: { slug: { equals: slug } }, limit: 1, depth: 1, draft })
  return res.docs[0] ?? null
})

export const getPostBySlug = cache(async (slug: string) => {
  const draft = await isDraft()
  const res = await cms.find({ collection: 'posts', where: { slug: { equals: slug } }, limit: 1, depth: 1, draft })
  return res.docs[0] ?? null
})

export const getServices = cache(async () => (await cms.find({ collection: 'services', sort: 'order', limit: 50 })).docs)
