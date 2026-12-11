import type { Metadata, Viewport } from 'next'
import { Suspense } from 'react'
import { Lexend, Source_Sans_3 } from 'next/font/google'
import localFont from 'next/font/local'
import { getStrings } from '@/lib/i18n'
import { Splash } from '@/components/ui/splash'
import './globals.css'

// Lexend for headings, Source Sans 3 for body: both designed for readability.
const lexend = Lexend({ subsets: ['latin'], variable: '--font-lexend', weight: ['500', '600', '700'] })
const sourceSans = Source_Sans_3({
  subsets: ['latin'],
  variable: '--font-source-sans',
  weight: ['400', '500', '600', '700'],
})
// Amiri Quran for Arabic: full harakat and Uthmani marks. It only covers Arabic letters (unicode-range), is fetched only
// when a page has Arabic, and is drawn larger because Arabic at the same size as Latin is hard to read, especially for elders.
const arabic = localFont({
  src: '../../node_modules/@fontsource/amiri-quran/files/amiri-quran-arabic-400-normal.woff2',
  variable: '--font-arabic',
  preload: false,
  adjustFontFallback: false,
  declarations: [
    { prop: 'unicode-range', value: 'U+0600-06FF, U+0750-077F, U+08A0-08FF, U+FB50-FDFF, U+FE70-FEFF' },
    { prop: 'size-adjust', value: '135%' },
  ],
})

export const metadata: Metadata = {
  title: 'Qalbi',
  description: "Teman Al-Qur'an Digital",
  appleWebApp: { capable: true, title: 'Qalbi', statusBarStyle: 'default' },
}

// viewportFit lets the tab bar sit above the iPhone home indicator; zoom stays allowed.
export const viewport: Viewport = { themeColor: '#0b6b45', viewportFit: 'cover' }

// Cache Components: the language comes from a cookie, so it is read inside <Suspense>, never at the top of the layout.
// shortcut: one root boundary with no fallback; give pages their own boundaries and skeletons in Steps 2 and 3.
export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="ms" suppressHydrationWarning className={`${lexend.variable} ${sourceSans.variable} ${arabic.variable}`}>
      <body>
        <Splash />
        <Suspense>
          <LangScope>{children}</LangScope>
        </Suspense>
      </body>
    </html>
  )
}

// Marks the page with the reader's language (the <html> shell is static, so it can't carry it).
async function LangScope({ children }: { children: React.ReactNode }) {
  const { lang } = await getStrings()
  return (
    <div lang={lang} className="contents">
      {children}
    </div>
  )
}
