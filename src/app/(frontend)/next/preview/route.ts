import { draftMode } from 'next/headers'
import { redirect } from 'next/navigation'
import { getPayloadClient } from '@/frontend/lib/data'

/** Turns on draft viewing for logged-in editors, then opens the page. */
export async function GET(request: Request) {
  const url = new URL(request.url)
  const raw = url.searchParams.get('path') || '/'
  const path = raw.startsWith('/') && !raw.startsWith('//') ? raw : '/'

  const payload = await getPayloadClient()
  const { user } = await payload.auth({ headers: request.headers })
  if (!user) return new Response('Please log in to the admin to preview drafts.', { status: 403 })

  ;(await draftMode()).enable()
  redirect(path)
}
