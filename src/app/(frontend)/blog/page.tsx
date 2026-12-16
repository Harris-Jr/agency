import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { RenderBlocks } from '@/frontend/components/blocks'
import { getPageBySlug } from '@/frontend/lib/data'

// The blog index is an ordinary CMS page with the slug "blog" (it contains a "Blog posts list" section).
export async function generateMetadata(): Promise<Metadata> {
  const page = await getPageBySlug('blog')
  return page
    ? { title: page.meta?.title || page.title, description: page.meta?.description ?? undefined }
    : {}
}

export default async function BlogIndex() {
  const page = await getPageBySlug('blog')
  if (!page) notFound()
  return <RenderBlocks blocks={page.layout} />
}
