import type { MetadataRoute } from 'next'

/** The CMS address is not a website: keep crawlers out of the admin and API (uploaded images excepted). */
export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: '*', allow: '/api/media/file/', disallow: '/' }] }
}
