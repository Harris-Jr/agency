import { cms, getServices, getSettings } from '@/lib/data'
import { absoluteURL, isPlaceholder } from '@/lib/seo'
import { connection } from 'next/server'

/**
 * /llms.txt: a plain-text summary of the business and its key pages for AI assistants
 * (the proposed llms.txt convention, https://llmstxt.org). Built from CMS content, so it stays current.
 */
export async function GET() {
  // Built per request (then cached), not at build time, so it always matches the CMS and the server's settings.
  await connection()
  const [s, services, pages, posts] = await Promise.all([
    getSettings(),
    getServices(),
    cms.find({ collection: 'pages', limit: 100, depth: 0 }),
    cms.find({ collection: 'posts', limit: 50, depth: 0, sort: '-publishedDate' }),
  ])
  const blog = (s.blogPath || '/blog').replace(/\/$/, '')
  const lines = [`# ${s.siteName}`, '']
  if (s.tagline) lines.push(`> ${s.tagline}`, '')
  const facts = [
    s.address && `- Based in: ${s.address}`,
    !isPlaceholder(s.email) && `- Email: ${s.email}`,
    !isPlaceholder(s.phone) && `- Phone: ${s.phone}`,
    `- Website: ${absoluteURL('/')}`,
  ].filter(Boolean)
  lines.push(...(facts as string[]), '')
  if (services.length) {
    lines.push('## Services', '')
    for (const sv of services) lines.push(`- [${sv.title}](${absoluteURL('/services')}): ${sv.summary}`)
    lines.push('')
  }
  lines.push('## Pages', '')
  for (const p of pages.docs) {
    const url = absoluteURL(p.slug === 'home' ? '/' : `/${p.slug}`)
    lines.push(`- [${p.meta?.title || p.title}](${url})${p.meta?.description ? `: ${p.meta.description}` : ''}`)
  }
  if (posts.docs.length) {
    lines.push('', '## Articles', '')
    for (const p of posts.docs) lines.push(`- [${p.title}](${absoluteURL(`${blog}/${p.slug}`)})${p.excerpt ? `: ${p.excerpt}` : ''}`)
  }
  return new Response(lines.join('\n') + '\n', {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' },
  })
}
