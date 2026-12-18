import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { RenderBlocks } from '@/components/blocks'
import { getPageBySlug, getSettings } from '@/lib/data'
import { JsonLd, pageGraph, pageMetadata } from '@/lib/seo'

// The blog index is an ordinary CMS page with the slug "blog" (it contains a "Blog posts list" section).
export async function generateMetadata(): Promise<Metadata> {
  const [page, s] = await Promise.all([getPageBySlug('blog'), getSettings()])
  if (!page) return {}
  return pageMetadata({
    title: page.meta?.title || page.title,
    description: page.meta?.description,
    path: '/blog',
    siteName: s.siteName,
  })
}

export default async function BlogIndex() {
  const [page, s] = await Promise.all([getPageBySlug('blog'), getSettings()])
  if (!page) notFound()
  return (
    <>
      <JsonLd
        data={pageGraph({
          path: '/blog',
          title: page.meta?.title || page.title,
          description: page.meta?.description,
          type: 'CollectionPage',
          crumbs: [
            { name: s.siteName, path: '/' },
            { name: page.title, path: '/blog' },
          ],
          modified: page.updatedAt,
        })}
      />
      <RenderBlocks blocks={page.layout} />
    </>
  )
}
