import { createHmac } from 'crypto'
import './env'

/** Where this CMS (admin + API) runs. */
export const cmsURL = (process.env.CMS_URL || 'http://localhost:3001').replace(/\/$/, '')
/** Where the public website runs. */
export const frontendURL = (process.env.FRONTEND_URL || 'http://localhost:3000').replace(/\/$/, '')

/** How long a preview link works. Once opened, the browser keeps its preview session. */
const PREVIEW_LINK_TTL_SECONDS = 2 * 60 * 60

/**
 * Address the admin opens for Preview and Live Preview: the website's preview route.
 * The link carries a signature (HMAC of the path and an expiry time) instead of the secret itself,
 * so a preview link that ends up in a log or browser history can't be reused for another page
 * or after it expires, and doesn't reveal the shared secret.
 */
export const previewPath = (collection: 'pages' | 'posts', slug?: string | null) => {
  const path = collection === 'posts' ? `/blog/${slug ?? ''}` : !slug || slug === 'home' ? '/' : `/${slug}`
  const expires = Math.floor(Date.now() / 1000) + PREVIEW_LINK_TTL_SECONDS
  const sig = createHmac('sha256', process.env.FRONTEND_SECRET || '')
    .update(`${path}\n${expires}`)
    .digest('hex')
  const qs = new URLSearchParams({ path, expires: String(expires), sig })
  return `${frontendURL}/next/preview?${qs}`
}
