import { createHmac, timingSafeEqual } from 'crypto'
import { draftMode } from 'next/headers'
import { redirect } from 'next/navigation'

/**
 * The admin's Preview and Live Preview open this address with a signed, short-lived link
 * (see backend/src/previewUrl.ts). If the signature and expiry check out, draft viewing is
 * switched on for this browser only, then the page opens.
 */
export async function GET(request: Request) {
  const url = new URL(request.url)
  const raw = url.searchParams.get('path') || '/'
  const path = raw.startsWith('/') && !raw.startsWith('//') && !raw.startsWith('/\\') ? raw : '/'
  const expires = Number(url.searchParams.get('expires'))
  const sig = url.searchParams.get('sig') || ''

  const secret = process.env.FRONTEND_SECRET
  const now = Math.floor(Date.now() / 1000)
  const fresh = Number.isFinite(expires) && expires > now && expires < now + 24 * 60 * 60

  let valid = false
  if (secret && secret.length >= 32 && fresh && /^[0-9a-f]{64}$/.test(sig)) {
    const expected = createHmac('sha256', secret).update(`${raw}\n${expires}`).digest()
    valid = timingSafeEqual(expected, Buffer.from(sig, 'hex'))
  }
  if (!valid) {
    return new Response('This preview link is invalid or has expired. Open the preview again from the admin panel.', {
      status: 403,
      headers: { 'Cache-Control': 'no-store' },
    })
  }

  ;(await draftMode()).enable()
  redirect(path)
}
