import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { RenderBlocks } from '@/frontend/components/blocks'
import { getPageBySlug } from '@/frontend/lib/data'

// The front page is the CMS page with the slug "home".
export async function generateMetadata(): Promise<Metadata> {
  const page = await getPageBySlug('home')
  return {
    title: page?.meta?.title ? { absolute: page.meta.title } : undefined,
    description: page?.meta?.description ?? undefined,
  }
}

export default async function HomePage() {
  const page = await getPageBySlug('home')
  if (!page) notFound()
  return <RenderBlocks blocks={page.layout} />
}
