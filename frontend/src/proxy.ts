import { NextResponse, type NextRequest } from 'next/server'

/*
 * Runs before every page request:
 * 1. With FORCE_HTTPS=true in production, sends plain-http visitors to https.
 * 2. Sets a strict Content Security Policy with a fresh random nonce, so only scripts that
 *    Next.js and our layout mark with that nonce can run (blocks injected scripts / XSS).
 */
const isProd = process.env.NODE_ENV === 'production'
const forceHttps = isProd && process.env.FORCE_HTTPS === 'true'
const cmsURL = (process.env.CMS_URL || 'http://localhost:3001').replace(/\/$/, '')

export function proxy(request: NextRequest) {
  // Opt-in (FORCE_HTTPS=true) because only a site behind an HTTPS proxy/CDN can tell http from https here.
  // Most hosts (Vercel, Netlify, Cloudflare) already redirect to https themselves.
  const host = request.nextUrl.hostname
  const local = host === 'localhost' || host === '127.0.0.1' || host === '::1'
  if (forceHttps && !local && request.headers.get('x-forwarded-proto') === 'http') {
    const url = request.nextUrl.clone()
    url.protocol = 'https:'
    url.port = ''
    return NextResponse.redirect(url, 308)
  }

  const nonce = btoa(crypto.randomUUID())
  const csp = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isProd ? '' : " 'unsafe-eval'"}`,
    "style-src 'self' 'unsafe-inline'",
    `img-src 'self' data: blob: ${cmsURL}`,
    "font-src 'self' data:",
    `connect-src 'self' ${cmsURL}${isProd ? '' : ' ws: wss:'}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    // Only the admin's Live Preview may show the site inside a frame.
    `frame-ancestors 'self' ${cmsURL}`,
    ...(isProd ? ['upgrade-insecure-requests'] : []),
  ].join('; ')

  const requestHeaders = new Headers(request.headers)
  requestHeaders.set('x-nonce', nonce)
  requestHeaders.set('content-security-policy', csp)

  const response = NextResponse.next({ request: { headers: requestHeaders } })
  response.headers.set('Content-Security-Policy', csp)
  return response
}

export const config = {
  // Pages only: skip static files, images and metadata files.
  matcher: [
    {
      source: '/((?!_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|llms.txt).*)',
      missing: [{ type: 'header', key: 'next-router-prefetch' }],
    },
  ],
}
