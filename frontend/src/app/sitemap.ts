import type { MetadataRoute } from 'next'
import { cms, getSettings } from '@/lib/data'
import { absoluteURL } from '@/lib/seo'
import { connection } from 'next/server'

/** Every published page and article, with when it last changed. Drafts are never listed. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Built per request (then cached), not at build time, so it always matches the CMS and the server's settings.
  await connection()
  const [pages, posts, s] = await Promise.all([
    cms.find({ collection: 'pages', limit: 1000, depth: 0 }),
    cms.find({ collection: 'posts', limit: 1000, depth: 0, sort: '-publishedDate' }),
    getSettings(),
  ])
  const blog = (s.blogPath || '/blog').replace(/\/$/, '')
  return [
    ...pages.docs.map((p) => ({
      url: absoluteURL(p.slug === 'home' ? '/' : `/${p.slug}`),
      lastModified: p.updatedAt,
      priority: p.slug === 'home' ? 1 : 0.8,
    })),
    ...posts.docs.map((p) => ({ url: absoluteURL(`${blog}/${p.slug}`), lastModified: p.updatedAt, priority: 0.6 })),
  ]
}
