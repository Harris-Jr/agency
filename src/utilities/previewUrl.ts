export const serverURL = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'

/** Address the admin opens for Preview and Live Preview. Only works for logged-in users. */
export const previewPath = (collection: 'pages' | 'posts', slug?: string | null) => {
  const path =
    collection === 'posts' ? `/blog/${slug ?? ''}` : !slug || slug === 'home' ? '/' : `/${slug}`
  return `${serverURL}/next/preview?path=${encodeURIComponent(path)}`
}
