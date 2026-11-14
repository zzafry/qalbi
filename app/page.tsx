import { BookOpenText, QrCode } from 'lucide-react'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { AppBar } from '@/components/AppBar'
import { getSession, homeFor } from '@/lib/auth'
import { getStrings } from '@/lib/i18n'

export default async function Welcome() {
  const { profile } = await getSession()
  if (profile) redirect(homeFor(profile.role))
  const { t } = await getStrings()
  return (
    <>
      <AppBar />
      <main className="page center">
        <div className="welcome-art" aria-hidden>
          <BookOpenText size={64} />
        </div>
        <div className="stack-sm">
          <h1>{t.appName}</h1>
          <p className="lead muted">{t.tagline}</p>
        </div>
        <div className="card stack center">
          <span className="icon-circle gold" aria-hidden>
            <QrCode size={28} />
          </span>
          <p className="lead">{t.welcome}</p>
          <p className="muted small">{t.welcomeHelp}</p>
        </div>
        <Link href="/login" className="button secondary">
          {t.staffLogin}
        </Link>
      </main>
    </>
  )
}
