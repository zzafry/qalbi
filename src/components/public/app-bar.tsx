import Image from 'next/image'
import Link from 'next/link'
import { LanguageButton } from '@/components/ui/language-button'
import { PrintButton } from '@/components/ui/print-button'
import { getStrings } from '@/lib/i18n'

// P9: BM/EN switch and Print on every page.
export async function AppBar() {
  const { t } = await getStrings()
  return (
    <header className="app-bar">
      <Link href="/" className="brand" aria-label={t.appName}>
        <Image
          className="brand-logo"
          src="/brand-mark.svg"
          alt=""
          width={64}
          height={36}
          style={{ width: 'auto' }}
          priority
          unoptimized
        />
      </Link>
      <div className="app-bar-actions">
        <LanguageButton label={t.switchLanguage} />
        <PrintButton label={t.print} />
      </div>
    </header>
  )
}
