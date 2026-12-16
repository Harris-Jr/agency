import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import { RenderBlocks } from '@/frontend/components/blocks'
import { getPageBySlug } from '@/frontend/lib/data'

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const page = await getPageBySlug(slug)
  if (!page) return {}
  return { title: page.meta?.title || page.title, description: page.meta?.description ?? undefined }
}

export default async function Page({ params }: Props) {
  const { slug } = await params
  if (slug === 'home') redirect('/')
  const page = await getPageBySlug(slug)
  if (!page) notFound()
  return <RenderBlocks blocks={page.layout} />
}
