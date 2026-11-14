import type { Metadata, Viewport } from 'next'
import { getStrings } from '@/lib/i18n'
import './globals.css'

export const metadata: Metadata = {
  title: 'QALBI',
  description: "Teman Al-Qur'an Digital",
  appleWebApp: { capable: true, title: 'QALBI', statusBarStyle: 'default' },
}

export const viewport: Viewport = { themeColor: '#0b6b45' }

export default async function RootLayout({ children }: LayoutProps<'/'>) {
  const { lang } = await getStrings()
  return (
    <html lang={lang}>
      <body>{children}</body>
    </html>
  )
}
