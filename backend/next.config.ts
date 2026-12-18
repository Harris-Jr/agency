import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'
import path from 'path'
import { fileURLToPath } from 'url'

const dirname = path.dirname(fileURLToPath(import.meta.url))
const isProd = process.env.NODE_ENV === 'production'
// Read when the app is built and started (backend/.env).
const frontendURL = (process.env.FRONTEND_URL || 'http://localhost:3000').replace(/\/$/, '')

/** Security headers for the admin panel and API. */
const adminCsp = [
  "default-src 'self'",
  // Next.js and the Payload admin use inline scripts; eval only in development (hot reload).
  `script-src 'self' 'unsafe-inline'${isProd ? '' : " 'unsafe-eval'"}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://www.gravatar.com",
  "font-src 'self' data:",
  `connect-src 'self'${isProd ? '' : ' ws: wss:'}`,
  // Live Preview shows the website inside the admin.
  `frame-src 'self' ${frontendURL}`,
  "frame-ancestors 'self'",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ')

const common = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=()' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  ...(isProd ? [{ key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' }] : []),
]

const nextConfig: NextConfig = {
  // Code shared with the website lives in ../shared
  transpilePackages: ['@agency/shared'],
  poweredByHeader: false,
  async headers() {
    return [
      { source: '/:path*', headers: [...common, { key: 'Content-Security-Policy', value: adminCsp }] },
      // The admin and API are not for search engines. Uploaded images stay indexable.
      { source: '/((?!api/media/file/).*)', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] },
      // Uploaded files can never run scripts, even if a harmful file slipped through.
      {
        source: '/api/media/file/:path*',
        headers: [
          { key: 'Content-Security-Policy', value: "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; sandbox" },
          { key: 'Cross-Origin-Resource-Policy', value: 'cross-origin' },
        ],
      },
    ]
  },
  // This app is only the CMS: send the bare address to the admin panel.
  async redirects() {
    return [{ source: '/', destination: '/admin', permanent: false }]
  },
  webpack: (webpackConfig) => {
    webpackConfig.resolve.extensionAlias = {
      '.cjs': ['.cts', '.cjs'],
      '.js': ['.ts', '.tsx', '.js', '.jsx'],
      '.mjs': ['.mts', '.mjs'],
    }
    return webpackConfig
  },
  // npm workspaces install packages in the repo root, so Turbopack starts there.
  turbopack: { root: path.resolve(dirname, '..') },
  agentRules: false,
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
