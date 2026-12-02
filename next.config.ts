import type { NextConfig } from 'next'

// Cache Components left off: every page depends on the logged-in user, so plain per-request rendering is simpler.
const nextConfig: NextConfig = {
  // Content moved under Teaching so teachers can edit it too; keep old admin links (and ?topic=) working.
  async redirects() {
    return [{ source: '/admin/content', destination: '/teacher/content', permanent: true }]
  },
}

export default nextConfig
