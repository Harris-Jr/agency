import { timingSafeEqual } from 'crypto'
import { revalidateTag } from 'next/cache'
import { CMS_CACHE_TAG } from '@/lib/data'

/** Called by the CMS after something is published, so visitors see the change immediately. */
export async function POST(request: Request) {
  const given = Buffer.from(request.headers.get('x-frontend-secret') || '')
  const expected = Buffer.from(process.env.FRONTEND_SECRET || '')
  if (expected.length < 32 || given.length !== expected.length || !timingSafeEqual(given, expected)) {
    return new Response('Forbidden', { status: 403 })
  }
  revalidateTag(CMS_CACHE_TAG, { expire: 0 })
  return Response.json({ revalidated: true })
}
