import type { Metadata, Viewport } from 'next'
import { Lexend, Source_Sans_3 } from 'next/font/google'
import { getStrings } from '@/lib/i18n'
import './globals.css'

// Lexend for headings, Source Sans 3 for body: both designed for readability.
const lexend = Lexend({ subsets: ['latin'], variable: '--font-lexend', weight: ['500', '600', '700'] })
const sourceSans = Source_Sans_3({ subsets: ['latin'], variable: '--font-source-sans', weight: ['400', '500', '600', '700'] })

export const metadata: Metadata = {
  title: 'QALBI',
  description: "Teman Al-Qur'an Digital",
  appleWebApp: { capable: true, title: 'QALBI', statusBarStyle: 'default' },
}

// viewportFit lets the tab bar sit above the iPhone home indicator; zoom stays allowed.
export const viewport: Viewport = { themeColor: '#0b6b45', viewportFit: 'cover' }

export default async function RootLayout({ children }: LayoutProps<'/'>) {
  const { lang } = await getStrings()
  return (
    <html lang={lang} className={`${lexend.variable} ${sourceSans.variable}`}>
      <body>{children}</body>
    </html>
  )
}
