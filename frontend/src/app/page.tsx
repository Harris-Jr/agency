import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { RenderBlocks } from '@/components/blocks'
import { getPageBySlug, getSettings } from '@/lib/data'
import { JsonLd, pageGraph, pageMetadata } from '@/lib/seo'

// The front page is the CMS page with the slug "home".
export async function generateMetadata(): Promise<Metadata> {
  const [page, s] = await Promise.all([getPageBySlug('home'), getSettings()])
  if (!page) return {}
  return pageMetadata({
    title: page.meta?.title || s.siteName,
    description: page.meta?.description ?? s.tagline,
    path: '/',
    absoluteTitle: true,
    siteName: s.siteName,
  })
}

export default async function HomePage() {
  const [page, s] = await Promise.all([getPageBySlug('home'), getSettings()])
  if (!page) notFound()
  return (
    <>
      <JsonLd
        data={pageGraph({
          path: '/',
          title: page.meta?.title || s.siteName,
          description: page.meta?.description ?? s.tagline,
          crumbs: [{ name: s.siteName, path: '/' }],
          modified: page.updatedAt,
        })}
      />
      <RenderBlocks blocks={page.layout} />
    </>
  )
}
