import type { NextConfig } from 'next'
import path from 'path'
import { fileURLToPath } from 'url'

const dirname = path.dirname(fileURLToPath(import.meta.url))

const nextConfig: NextConfig = {
  // Code shared with the backend lives in ../shared
  transpilePackages: ['@agency/shared'],
  // npm workspaces install packages in the repo root, so Turbopack starts there.
  turbopack: { root: path.resolve(dirname, '..') },
  agentRules: false,
}

export default nextConfig
