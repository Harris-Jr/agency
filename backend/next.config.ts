import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'
import path from 'path'
import { fileURLToPath } from 'url'

const dirname = path.dirname(fileURLToPath(import.meta.url))

const nextConfig: NextConfig = {
  // Code shared with the website lives in ../shared
  transpilePackages: ['@agency/shared'],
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
