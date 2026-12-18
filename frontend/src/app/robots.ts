import type { MetadataRoute } from 'next'
import { absoluteURL } from '@/lib/seo'
import { connection } from 'next/server'

/*
 * Crawling rules.
 * - Everyone may read the public site. Internal routes (/next/: previews, cache refresh) are off-limits.
 * - Search engines and AI *answer/search* crawlers are always allowed, so the business can be found and cited.
 * - AI *training* crawlers are allowed by default too. Set BLOCK_AI_TRAINING=true in frontend/.env to opt out.
 *   (Robots rules are a request that reputable crawlers honour; they are not access control.)
 */
const TRAINING_CRAWLERS = ['GPTBot', 'Google-Extended', 'CCBot', 'ClaudeBot', 'Applebot-Extended', 'meta-externalagent', 'Bytespider']

export default async function robots(): Promise<MetadataRoute.Robots> {
  // Built per request (then cached), not at build time, so it always matches the CMS and the server's settings.
  await connection()
  const blockTraining = process.env.BLOCK_AI_TRAINING === 'true'
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: '/next/' },
      ...(blockTraining ? [{ userAgent: TRAINING_CRAWLERS, disallow: '/' }] : []),
    ],
    sitemap: absoluteURL('/sitemap.xml'),
    host: absoluteURL('/').replace(/\/$/, ''),
  }
}
