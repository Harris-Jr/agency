import './env'

/** Where this CMS (admin + API) runs. */
export const cmsURL = process.env.CMS_URL || 'http://localhost:3001'
/** Where the public website runs. */
export const frontendURL = process.env.FRONTEND_URL || 'http://localhost:3000'

/**
 * Address the admin opens for Preview and Live Preview: the website's preview route,
 * which checks the shared secret and then shows drafts.
 */
export const previewPath = (collection: 'pages' | 'posts', slug?: string | null) => {
  const path = collection === 'posts' ? `/blog/${slug ?? ''}` : !slug || slug === 'home' ? '/' : `/${slug}`
  const secret = encodeURIComponent(process.env.FRONTEND_SECRET || '')
  return `${frontendURL}/next/preview?path=${encodeURIComponent(path)}&secret=${secret}`
}
