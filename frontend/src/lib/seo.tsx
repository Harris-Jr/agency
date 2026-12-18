import type { Metadata } from 'next'
import type { Setting } from '@agency/shared/types'
import { mediaURL, siteURL } from './data'

/*
 * Search, social and AI-friendly metadata in one place:
 * canonical URLs, Open Graph / Twitter cards and JSON-LD structured data (schema.org).
 * Everything comes from the CMS; placeholder contact details are never published as facts.
 */

export const absoluteURL = (path = '/') => new URL(path, `${siteURL}/`).toString()
export const orgId = `${siteURL}/#organization`
export const websiteId = `${siteURL}/#website`

/** Starter values like hello@example.com or +260 97 000 0000 are left out of structured data. */
export function isPlaceholder(v?: string | null) {
  if (!v) return true
  const compact = v.replace(/[\s-]/g, '')
  return /example\.(com|org|net)/i.test(v) || /0{6,}/.test(compact)
}

/** Social links seeded as bare domains (https://instagram.com) are placeholders, not profiles. */
const isProfileUrl = (href?: string | null) => {
  try {
    const u = new URL(href || '')
    return u.protocol === 'https:' && u.pathname.replace(/\/+$/, '').length > 1
  } catch {
    return false
  }
}

/** Social card image: the CMS image if there is one, otherwise a branded card drawn on the fly. */
export function shareImage(title: string, image?: string | null) {
  const fromCms = mediaURL(image)
  return fromCms ?? `/next/og?${new URLSearchParams({ title })}`
}

type PageMetaInput = {
  title: string
  description?: string | null
  path: string
  image?: string | null
  type?: 'website' | 'article'
  publishedTime?: string | null
  modifiedTime?: string | null
  /** Use the title as-is instead of adding " · Site name" (the home page). */
  absoluteTitle?: boolean
  siteName: string
}

export function pageMetadata(i: PageMetaInput): Metadata {
  const description = i.description ?? undefined
  const fullTitle = i.absoluteTitle ? i.title : `${i.title} · ${i.siteName}`
  const img = shareImage(i.title, i.image)
  return {
    title: i.absoluteTitle ? { absolute: i.title } : i.title,
    description,
    alternates: { canonical: i.path },
    openGraph: {
      type: i.type ?? 'website',
      url: i.path,
      siteName: i.siteName,
      title: fullTitle,
      description,
      locale: 'en',
      images: [{ url: img, width: 1200, height: 630, alt: i.title }],
      ...(i.type === 'article'
        ? { publishedTime: i.publishedTime ?? undefined, modifiedTime: i.modifiedTime ?? undefined }
        : {}),
    },
    twitter: { card: 'summary_large_image', title: fullTitle, description, images: [img] },
  }
}

/** Organization + WebSite: who the business is, on every page. */
export function siteGraph(s: Setting, serviceNames: string[]) {
  const logo = typeof s.logo === 'object' && s.logo?.url ? mediaURL(s.logo.url) : null
  const sameAs = (s.socials ?? []).map((x) => x.href).filter(isProfileUrl)
  const organization: Record<string, unknown> = {
    '@type': 'Organization',
    '@id': orgId,
    name: s.siteName,
    url: absoluteURL('/'),
    description: s.tagline ?? undefined,
    ...(logo ? { logo: { '@type': 'ImageObject', url: logo } } : {}),
    ...(!isPlaceholder(s.email) ? { email: s.email } : {}),
    ...(!isPlaceholder(s.phone) ? { telephone: s.phone } : {}),
    ...(s.address ? { address: { '@type': 'PostalAddress', addressLocality: s.address } } : {}),
    ...(sameAs.length ? { sameAs } : {}),
    ...(serviceNames.length ? { knowsAbout: serviceNames } : {}),
  }
  return [
    organization,
    {
      '@type': 'WebSite',
      '@id': websiteId,
      url: absoluteURL('/'),
      name: s.siteName,
      description: s.tagline ?? undefined,
      publisher: { '@id': orgId },
      inLanguage: 'en',
    },
  ]
}

/** schema.org type that best describes a CMS page. */
export function pageTypeFor(slug: string) {
  if (slug === 'about') return 'AboutPage'
  if (slug === 'contact') return 'ContactPage'
  if (slug === 'blog' || slug === 'work' || slug === 'templates') return 'CollectionPage'
  return 'WebPage'
}

/** The page itself, with its breadcrumb trail. */
export function pageGraph(opts: {
  path: string
  title: string
  description?: string | null
  type?: string
  crumbs: { name: string; path: string }[]
  modified?: string | null
}) {
  const url = absoluteURL(opts.path)
  const items = opts.crumbs.map((c, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name: c.name,
    item: absoluteURL(c.path),
  }))
  return [
    {
      '@type': opts.type ?? 'WebPage',
      '@id': `${url}#webpage`,
      url,
      name: opts.title,
      description: opts.description ?? undefined,
      isPartOf: { '@id': websiteId },
      about: { '@id': orgId },
      inLanguage: 'en',
      ...(opts.modified ? { dateModified: opts.modified } : {}),
      ...(items.length > 1 ? { breadcrumb: { '@id': `${url}#breadcrumb` } } : {}),
    },
    ...(items.length > 1 ? [{ '@type': 'BreadcrumbList', '@id': `${url}#breadcrumb`, itemListElement: items }] : []),
  ]
}

/**
 * Writes JSON-LD safely: "<" is escaped so text from the CMS can never close the script tag
 * (which would otherwise allow HTML/script injection).
 */
export function JsonLd({ data }: { data: Record<string, unknown> | Record<string, unknown>[] }) {
  const body = Array.isArray(data) ? { '@context': 'https://schema.org', '@graph': data } : { '@context': 'https://schema.org', ...data }
  const json = JSON.stringify(body).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029')
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />
}
