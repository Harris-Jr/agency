import { ImageResponse } from 'next/og'
import { resolvePalette } from '@agency/shared/palette'
import { getSettings } from '@/lib/data'

/**
 * Social preview image (1200×630) for pages without their own share image:
 * the page title on the site's colours. Used by WhatsApp, LinkedIn, X, Facebook, Slack…
 */
/** Shortens at a word boundary and adds an ellipsis. */
const clip = (text: string, max: number) =>
  text.length <= max ? text : `${text.slice(0, text.lastIndexOf(' ', max)).replace(/[,.;:]$/, '')}…`

export async function GET(request: Request) {
  const s = await getSettings()
  const t = resolvePalette(s)
  const title = (new URL(request.url).searchParams.get('title') || s.siteName)
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '72px 80px',
          background: `radial-gradient(circle at 85% 20%, ${t.accentOnDark}33, transparent 55%), ${t.bgDark}`,
          color: t.textOnDark,
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, fontSize: 34, fontWeight: 700 }}>
          <div style={{ width: 34, height: 34, borderRadius: 34, background: t.accentOnDark }} />
          {s.siteName}
        </div>
        <div style={{ display: 'flex', fontSize: title.length > 60 ? 64 : 80, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2 }}>
          {title}
        </div>
        <div style={{ display: 'flex', fontSize: 28, opacity: 0.7 }}>{clip(s.tagline || '', 150)}</div>
      </div>
    ),
    { width: 1200, height: 630, headers: { 'Cache-Control': 'public, max-age=86400, s-maxage=86400' } },
  )
}
