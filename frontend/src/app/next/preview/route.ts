import { draftMode } from 'next/headers'
import { redirect } from 'next/navigation'
import '@/env'

/**
 * The admin's Preview and Live Preview open this address with the shared secret.
 * It switches on draft viewing for this browser, then opens the page.
 */
export async function GET(request: Request) {
  const url = new URL(request.url)
  const raw = url.searchParams.get('path') || '/'
  const path = raw.startsWith('/') && !raw.startsWith('//') ? raw : '/'

  const expected = process.env.FRONTEND_SECRET
  if (!expected || url.searchParams.get('secret') !== expected) {
    return new Response('Open previews from the admin panel.', { status: 403 })
  }

  ;(await draftMode()).enable()
  redirect(path)
}
