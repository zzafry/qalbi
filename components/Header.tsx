import Link from 'next/link'
import { switchLanguage } from '@/app/actions'
import { PrintButton } from '@/components/PrintButton'
import { getStrings } from '@/lib/i18n'

// P9: BM/EN switch and Print on every page.
export async function Header({ children }: { children?: React.ReactNode }) {
  const { t } = await getStrings()
  return (
    <header className="header no-print">
      <div className="header-bar">
        <Link href="/" className="brand">
          {t.appName}
        </Link>
        <div className="row">
          <form action={switchLanguage}>
            <button className="secondary">{t.switchLanguage}</button>
          </form>
          <PrintButton label={t.print} />
        </div>
      </div>
      {children}
    </header>
  )
}
