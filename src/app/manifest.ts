import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Qalbi',
    short_name: 'Qalbi',
    description: "Teman Al-Qur'an Digital",
    start_url: '/',
    display: 'standalone',
    background_color: '#f8f4e3',
    theme_color: '#0b6b45',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
  }
}
