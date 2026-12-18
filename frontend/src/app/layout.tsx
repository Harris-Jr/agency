import '@fontsource-variable/inter'
import '@fontsource/instrument-serif/400.css'
import '@fontsource/instrument-serif/400-italic.css'
import '@/styles/site.css'

import type { Metadata } from 'next'
import { draftMode, headers } from 'next/headers'
import type { ReactNode } from 'react'
import { Footer } from '@/components/Footer'
import { Header } from '@/components/Header'
import { LivePreview } from '@/components/LivePreview'
import { Motion } from '@/components/Motion'
import { cmsURL, getServices, getSettings, mediaURL, siteURL } from '@/lib/data'
import { JsonLd, siteGraph } from '@/lib/seo'
import { paletteCss } from '@agency/shared/palette'


export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings()
  const { isEnabled: preview } = await draftMode()
  const share = typeof s.shareImage === 'object' ? (mediaURL(s.shareImage?.url) ?? undefined) : undefined
  return {
    metadataBase: new URL(siteURL),
    title: { default: s.siteName, template: `%s · ${s.siteName}` },
    description: s.tagline ?? undefined,
    applicationName: s.siteName,
    openGraph: { siteName: s.siteName, locale: 'en', images: share ? [share] : undefined },
    // Drafts shown in preview must never be indexed.
    robots: preview ? { index: false, follow: false } : { index: true, follow: true },
    // Ownership codes for Google Search Console / Bing Webmaster Tools (frontend/.env).
    verification: {
      google: process.env.GOOGLE_SITE_VERIFICATION || undefined,
      other: process.env.BING_SITE_VERIFICATION ? { 'msvalidate.01': process.env.BING_SITE_VERIFICATION } : undefined,
    },
    formatDetection: { telephone: false },
  }
}

// Hides reveal elements until animations are ready, and shows everything after 2.5s whatever happens.
const bootScript = `document.documentElement.classList.add('js');setTimeout(function(){document.documentElement.classList.add('motion-ready')},2500);`

export default async function RootLayout({ children }: { children: ReactNode }) {
  // Nonce from src/proxy.ts: lets this inline script run under the Content Security Policy.
  const nonce = (await headers()).get('x-nonce') ?? undefined
  const [s, services] = await Promise.all([getSettings(), getServices()])
  const { isEnabled: preview } = await draftMode()
  const logo = typeof s.logo === 'object' && s.logo ? mediaURL(s.logo.url) : null
  return (
    <html lang="en" data-tone="dark" suppressHydrationWarning>
      <head>
        <script nonce={nonce} dangerouslySetInnerHTML={{ __html: bootScript }} />
        {/* Site colours from Site settings → Colours (validated hex values only). */}
        <style dangerouslySetInnerHTML={{ __html: paletteCss(s) }} />
        {/* Who this business is, for search engines and AI assistants (schema.org). */}
        <JsonLd data={siteGraph(s, services.map((x) => x.title))} />
      </head>
      <body>
        <div className="page-bg" aria-hidden="true">
          <div className="page-glow" />
        </div>
        <div className="grain" aria-hidden="true" />
        <a href="#main" className="skip">
          {s.skipLabel}
        </a>
        <Header
          siteName={s.siteName}
          logoUrl={logo}
          nav={(s.nav ?? []).map((n) => ({ label: n.label, href: n.href }))}
          ctaLabel={s.ctaLabel}
          ctaHref={s.ctaHref}
          menuLabel={s.menuLabel || ''}
        />
        <main id="main">{children}</main>
        <Footer />
        <Motion />
        {preview && (
          <>
            <LivePreview serverURL={cmsURL} />
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- route handler needs a full request */}
            <a className="preview-bar" href="/next/exit-preview">
              {s.previewBarLabel}
            </a>
          </>
        )}
      </body>
    </html>
  )
}
