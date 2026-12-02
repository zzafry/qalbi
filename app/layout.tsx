import type { Metadata, Viewport } from 'next'
import { Lexend, Source_Sans_3 } from 'next/font/google'
import localFont from 'next/font/local'
import { getStrings } from '@/lib/i18n'
import './globals.css'

// Lexend for headings, Source Sans 3 for body: both designed for readability.
const lexend = Lexend({ subsets: ['latin'], variable: '--font-lexend', weight: ['500', '600', '700'] })
const sourceSans = Source_Sans_3({ subsets: ['latin'], variable: '--font-source-sans', weight: ['400', '500', '600', '700'] })
// Amiri Quran for Arabic: full harakat and Uthmani marks. It only covers Arabic letters (unicode-range), is fetched only
// when a page has Arabic, and is drawn larger because Arabic at the same size as Latin is hard to read, especially for elders.
const arabic = localFont({
  src: '../node_modules/@fontsource/amiri-quran/files/amiri-quran-arabic-400-normal.woff2',
  variable: '--font-arabic',
  preload: false,
  adjustFontFallback: false,
  declarations: [
    { prop: 'unicode-range', value: 'U+0600-06FF, U+0750-077F, U+08A0-08FF, U+FB50-FDFF, U+FE70-FEFF' },
    { prop: 'size-adjust', value: '135%' },
  ],
})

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
    <html lang={lang} className={`${lexend.variable} ${sourceSans.variable} ${arabic.variable}`}>
      <body>{children}</body>
    </html>
  )
}
