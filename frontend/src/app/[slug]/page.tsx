import type { Metadata } from 'next'
import { notFound, permanentRedirect } from 'next/navigation'
import { RenderBlocks } from '@/components/blocks'
import { getPageBySlug, getSettings } from '@/lib/data'
import { JsonLd, pageGraph, pageMetadata, pageTypeFor } from '@/lib/seo'

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const [page, s] = await Promise.all([getPageBySlug(slug), getSettings()])
  if (!page) return {}
  return pageMetadata({
    title: page.meta?.title || page.title,
    description: page.meta?.description,
    path: `/${slug}`,
    siteName: s.siteName,
  })
}

export default async function Page({ params }: Props) {
  const { slug } = await params
  // "/home" would duplicate the front page: send it (and its ranking signals) to "/".
  if (slug === 'home') permanentRedirect('/')
  const [page, s] = await Promise.all([getPageBySlug(slug), getSettings()])
  if (!page) notFound()
  return (
    <>
      <JsonLd
        data={pageGraph({
          path: `/${slug}`,
          title: page.meta?.title || page.title,
          description: page.meta?.description,
          type: pageTypeFor(slug),
          crumbs: [
            { name: s.siteName, path: '/' },
            { name: page.title, path: `/${slug}` },
          ],
          modified: page.updatedAt,
        })}
      />
      <RenderBlocks blocks={page.layout} />
    </>
  )
}
