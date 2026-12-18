import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { CmsImage } from '@/components/CmsImage'
import { RichText } from '@/components/RichText'
import { DisplayLines, Section } from '@/components/ui'
import { cms, cmsURL, getPostBySlug, getSettings, mediaURL } from '@/lib/data'
import { absoluteURL, JsonLd, orgId, pageGraph, pageMetadata } from '@/lib/seo'

type Props = { params: Promise<{ slug: string }> }

const blogBase = (path?: string | null) => (path || '/blog').replace(/\/$/, '')

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const [post, s] = await Promise.all([getPostBySlug((await params).slug), getSettings()])
  if (!post) return {}
  const cover = typeof post.cover === 'object' && post.cover ? post.cover : null
  return pageMetadata({
    title: post.title,
    description: post.excerpt,
    path: `${blogBase(s.blogPath)}/${post.slug}`,
    image: cover?.sizes?.wide?.url || cover?.url,
    type: 'article',
    publishedTime: post.publishedDate || post.createdAt,
    modifiedTime: post.updatedAt,
    siteName: s.siteName,
  })
}

const formatDate = (iso?: string | null) =>
  iso ? new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(iso)) : null

export default async function PostPage({ params }: Props) {
  const [post, settings] = await Promise.all([getPostBySlug((await params).slug), getSettings()])
  if (!post) notFound()
  const cover = typeof post.cover === 'object' && post.cover ? post.cover : null
  const base = blogBase(settings.blogPath)
  const path = `${base}/${post.slug}`
  const published = post.publishedDate || post.createdAt

  // Related reading: same category first, then the newest other articles.
  const others = (where: Record<string, unknown>) =>
    cms.find({ collection: 'posts', where, sort: '-publishedDate', limit: 3, depth: 1 }).then((r) => r.docs)
  let related = post.category
    ? await others({ and: [{ slug: { not_equals: post.slug } }, { category: { equals: post.category } }] })
    : []
  if (related.length < 3) {
    const more = await others({ slug: { not_equals: post.slug } })
    related = [...related, ...more.filter((m) => !related.some((r) => r.id === m.id))].slice(0, 3)
  }

  return (
    <>
      <JsonLd
        data={[
          ...pageGraph({
            path,
            title: post.title,
            description: post.excerpt,
            crumbs: [
              { name: settings.siteName, path: '/' },
              { name: 'Blog', path: base },
              { name: post.title, path },
            ],
            modified: post.updatedAt,
          }),
          {
            '@type': 'BlogPosting',
            '@id': `${absoluteURL(path)}#article`,
            headline: post.title,
            description: post.excerpt ?? undefined,
            datePublished: published,
            dateModified: post.updatedAt,
            mainEntityOfPage: { '@id': `${absoluteURL(path)}#webpage` },
            author: { '@id': orgId },
            publisher: { '@id': orgId },
            inLanguage: 'en',
            ...(cover?.url ? { image: mediaURL(cover.sizes?.wide?.url || cover.url) } : {}),
          },
        ]}
      />
      <Section theme="lavender" edges={{ nextTheme: 'light' }} className="page-header post-header">
        <Link href={base} className="link small" data-reveal>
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
        <p className="small muted post-dates" data-reveal data-delay="0.25">
          <time dateTime={published}>{formatDate(published)}</time>
          {formatDate(post.updatedAt) !== formatDate(published) && (
            <>
              {' · '}
              {settings.blogUpdatedLabel} <time dateTime={post.updatedAt}>{formatDate(post.updatedAt)}</time>
            </>
          )}
        </p>
      </Section>
      <Section theme="light" edges={{ prevTheme: 'lavender', isLast: true }}>
        {cover && <CmsImage media={cover} className="post-cover" sizes="(max-width: 960px) 100vw, 960px" priority />}
        <article className="prose">
          {post.content && <RichText data={post.content as never} mediaBase={cmsURL} />}
        </article>
        {related.length > 0 && (
          <aside className="related-posts" aria-labelledby="related-title">
            <h2 id="related-title" className="eyebrow-plain">
              {settings.blogRelatedTitle}
            </h2>
            <ul>
              {related.map((r) => (
                <li key={r.id}>
                  <Link href={`${base}/${r.slug}`} className="link">
                    {r.title}
                  </Link>
                  {r.excerpt && <p className="small muted">{r.excerpt}</p>}
                </li>
              ))}
            </ul>
          </aside>
        )}
      </Section>
    </>
  )
}
