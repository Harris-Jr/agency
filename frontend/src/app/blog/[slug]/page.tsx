import { RichText } from '@/components/RichText'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { DisplayLines, Section } from '@/components/ui'
import { cmsURL, getPostBySlug, getSettings, mediaURL } from '@/lib/data'

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getPostBySlug((await params).slug)
  return post ? { title: post.title, description: post.excerpt ?? undefined } : {}
}

export default async function PostPage({ params }: Props) {
  const [post, settings] = await Promise.all([getPostBySlug((await params).slug), getSettings()])
  if (!post) notFound()
  const cover = typeof post.cover === 'object' && post.cover ? post.cover : null
  return (
    <>
      <Section theme="lavender" edges={{ nextTheme: 'light' }} className="page-header post-header">
        <Link href={settings.blogPath || '/blog'} className="link small" data-reveal>
          {settings.blogBackLabel}
        </Link>
        <h1 className="display" data-lines>
          <DisplayLines title={post.title} />
        </h1>
        {post.excerpt && (
          <p className="lead" data-reveal data-delay="0.2">
            {post.excerpt}
          </p>
        )}
      </Section>
      <Section theme="light" edges={{ prevTheme: 'lavender', isLast: true }}>
        {cover?.url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="post-cover" src={mediaURL(cover.sizes?.wide?.url || cover.url) ?? ''} alt={cover.alt} />
        )}
        <article className="prose" data-reveal>
          {post.content && <RichText data={post.content as never} mediaBase={cmsURL} />}
        </article>
      </Section>
    </>
  )
}
