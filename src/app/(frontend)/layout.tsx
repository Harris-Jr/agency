import '@fontsource-variable/inter'
import '@fontsource/instrument-serif/400.css'
import '@fontsource/instrument-serif/400-italic.css'
import '@/frontend/styles/site.css'

import type { Metadata } from 'next'
import { draftMode } from 'next/headers'
import type { ReactNode } from 'react'
import { Footer } from '@/frontend/components/Footer'
import { Header } from '@/frontend/components/Header'
import { LivePreview } from '@/frontend/components/LivePreview'
import { Motion } from '@/frontend/components/Motion'
import { getSettings } from '@/frontend/lib/data'
import { paletteCss } from '@/shared/palette'
import { serverURL } from '@/shared/previewUrl'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings()
  const share = typeof s.shareImage === 'object' && s.shareImage?.url ? s.shareImage.url : undefined
  return {
    metadataBase: new URL(serverURL),
    title: { default: s.siteName, template: `%s · ${s.siteName}` },
    description: s.tagline ?? undefined,
    openGraph: { siteName: s.siteName, images: share ? [share] : undefined },
  }
}

// Hides reveal elements until animations are ready, and shows everything after 2.5s whatever happens.
const bootScript = `document.documentElement.classList.add('js');setTimeout(function(){document.documentElement.classList.add('motion-ready')},2500);`

export default async function RootLayout({ children }: { children: ReactNode }) {
  const s = await getSettings()
  const { isEnabled: preview } = await draftMode()
  const logo = typeof s.logo === 'object' && s.logo ? s.logo.url : null
  return (
    <html lang="en" data-tone="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
        {/* Site colours from Site settings → Colours (validated hex values only). */}
        <style dangerouslySetInnerHTML={{ __html: paletteCss(s) }} />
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
            <LivePreview serverURL={serverURL} />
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
