/*
 * SEO / AEO checks against the running website:   npm run dev   then   npm run test:seo
 * Crawls every page listed in the sitemap and checks what search engines and AI assistants rely on.
 */
import { test, describe, before } from 'node:test'
import assert from 'node:assert/strict'

const SITE = process.env.TEST_SITE_URL || 'http://localhost:3000'
const pages = new Map() // path -> html
let sitemapUrls = []

const get = async (path) => {
  const r = await fetch(new URL(path, SITE), { redirect: 'manual' })
  return { status: r.status, headers: r.headers, text: await r.text() }
}
const pick = (html, re) => (html.match(re) || [])[1]
const meta = (html, key) =>
  pick(html, new RegExp(`<meta[^>]+(?:name|property)="${key.replace(/[:.]/g, '\\$&')}"[^>]+content="([^"]*)"`))
const decode = (s = '') => s.replace(/&amp;/g, '&').replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"')
const text = (s) => decode(s.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim())

before(async () => {
  const sm = await get('/sitemap.xml')
  assert.equal(sm.status, 200)
  sitemapUrls = [...sm.text.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
  for (const u of sitemapUrls) {
    const path = new URL(u).pathname
    const r = await get(path)
    assert.equal(r.status, 200, `${path} in sitemap but returns ${r.status}`)
    pages.set(path, r.text)
  }
})

describe('Crawling', () => {
  test('sitemap lists the main pages and only this site', () => {
    const paths = sitemapUrls.map((u) => new URL(u).pathname)
    for (const p of ['/', '/services', '/about', '/contact', '/faq', '/blog']) assert.ok(paths.includes(p), `${p} missing from sitemap`)
    assert.ok(sitemapUrls.every((u) => u.startsWith(new URL(SITE).origin) || !u.includes('localhost')), 'sitemap host mismatch')
    assert.ok(!paths.includes('/home'))
  })

  test('robots.txt allows the site, hides internal routes and points to the sitemap', async () => {
    const t = (await get('/robots.txt')).text
    assert.match(t, /User-Agent: \*\s+Allow: \/\s+Disallow: \/next\//)
    assert.match(t, /Sitemap: .*\/sitemap\.xml/)
  })

  test('llms.txt summarises the business', async () => {
    const r = await get('/llms.txt')
    assert.equal(r.status, 200)
    assert.match(r.text, /^# .+\n/)
    assert.match(r.text, /## Services/)
  })

  test('/home redirects permanently to /', async () => {
    const r = await get('/home')
    assert.equal(r.status, 308)
  })

  test('every internal link on every page works', async () => {
    const links = new Set()
    for (const html of pages.values())
      for (const m of html.matchAll(/<a[^>]+href="(\/[^"#?]*)/g)) if (!m[1].startsWith('//')) links.add(m[1] || '/')
    for (const l of links) {
      const r = await get(l)
      assert.ok([200, 308].includes(r.status), `${l} returns ${r.status}`)
    }
  })
})

describe('Every page', () => {
  test('has one H1, a unique title, a description and a canonical URL', () => {
    const titles = new Set()
    const descriptions = new Set()
    for (const [path, html] of pages) {
      const h1s = html.match(/<h1[\s>]/g) || []
      assert.equal(h1s.length, 1, `${path}: ${h1s.length} H1s`)
      const title = decode(pick(html, /<title>([^<]*)<\/title>/))
      assert.ok(title && title.length >= 15 && title.length <= 70, `${path}: title "${title}" (${title?.length})`)
      assert.ok(!titles.has(title), `${path}: duplicate title`)
      titles.add(title)
      const desc = meta(html, 'description')
      assert.ok(desc && desc.length >= 70 && desc.length <= 170, `${path}: description length ${desc?.length}`)
      assert.ok(!descriptions.has(desc), `${path}: duplicate description`)
      descriptions.add(desc)
      const canonical = pick(html, /<link rel="canonical" href="([^"]+)"/)
      assert.equal(canonical && new URL(canonical).pathname.replace(/\/$/, ''), path.replace(/\/$/, ''), `${path}: canonical`)
      assert.ok(!/<meta name="robots" content="[^"]*noindex/.test(html), `${path}: noindex`)
    }
  })

  test('has Open Graph and Twitter card tags', () => {
    for (const [path, html] of pages) {
      for (const k of ['og:title', 'og:description', 'og:url', 'og:image', 'og:type', 'twitter:card'])
        assert.ok(meta(html, k), `${path}: missing ${k}`)
    }
  })

  test('has valid JSON-LD with Organization and a page entity', () => {
    for (const [path, html] of pages) {
      const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]))
      const types = blocks.flatMap((b) => (b['@graph'] || [b]).map((x) => x['@type']))
      assert.ok(types.includes('Organization'), `${path}: no Organization`)
      assert.ok(types.some((t) => /Page$/.test(t)), `${path}: no WebPage`)
      if (path !== '/') assert.ok(types.includes('BreadcrumbList'), `${path}: no BreadcrumbList`)
      const raw = JSON.stringify(blocks)
      assert.ok(!/example\.(com|org)/.test(raw), `${path}: placeholder contact details in structured data`)
    }
  })

  test('headline words are separated (no run-together line breaks)', () => {
    for (const [path, html] of pages) {
      const h1 = text(pick(html, /<h1[^>]*>([\s\S]*?)<\/h1>/))
      assert.doesNotMatch(h1, /[a-z][A-Z]/, `${path}: "${h1}"`)
    }
  })

  test('images have alt text (empty only for decoration)', () => {
    for (const [path, html] of pages)
      for (const m of html.matchAll(/<img\b[^>]*>/g)) assert.match(m[0], /\balt="/, `${path}: ${m[0].slice(0, 80)}`)
  })
})

describe('Answers', () => {
  test('FAQ page exposes its questions as FAQPage data matching the visible text', () => {
    const html = pages.get('/faq')
    const block = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
      .map((m) => JSON.parse(m[1]))
      .find((b) => b['@type'] === 'FAQPage')
    assert.ok(block?.mainEntity?.length >= 3)
    const visible = text(html)
    for (const q of block.mainEntity) assert.ok(visible.includes(q.name), `question not visible: ${q.name}`)
  })

  test('articles carry BlogPosting data with dates', () => {
    const posts = [...pages.keys()].filter((p) => p.startsWith('/blog/'))
    for (const p of posts) {
      const html = pages.get(p)
      assert.match(html, /"@type":"BlogPosting"/)
      assert.match(html, /"datePublished":"\d{4}-/)
      assert.match(html, /<time dateTime="/)
    }
  })
})
