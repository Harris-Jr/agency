/**
 * Links typed into the CMS are only used if they are a normal web, email or phone link,
 * or a path on this site. Anything else (for example `javascript:`) is dropped, so a mistaken
 * or malicious link in the admin can't run code in visitors' browsers.
 */
export function safeHref(href?: string | null): string | null {
  if (!href) return null
  const h = href.trim()
  if (/^(https?:|mailto:|tel:)/i.test(h)) return h
  if (h.startsWith('/') && !h.startsWith('//')) return h
  if (h.startsWith('#') || h.startsWith('?')) return h
  return null
}
