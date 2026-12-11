import { Languages } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { switchLanguage } from '@/app/actions'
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
        <span className="brand-name">{t.appName}</span>
      </Link>
      <div className="app-bar-actions">
        <form action={switchLanguage}>
          <button className="secondary pill">
            <Languages size={20} aria-hidden /> {t.switchLanguage}
          </button>
        </form>
        <PrintButton label={t.print} />
      </div>
    </header>
  )
}
