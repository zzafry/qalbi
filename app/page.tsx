import Link from 'next/link'
import { redirect } from 'next/navigation'
import { Header } from '@/components/Header'
import { getSession, homeFor } from '@/lib/auth'
import { getStrings } from '@/lib/i18n'

export default async function Welcome() {
  const { profile } = await getSession()
  if (profile) redirect(homeFor(profile.role))
  const { t } = await getStrings()
  return (
    <>
      <Header />
      <main className="stack center">
        <h1>{t.appName}</h1>
        <p className="lead">{t.tagline}</p>
        <p>{t.welcome}</p>
        <Link href="/login" className="muted">
          {t.staffLogin}
        </Link>
      </main>
    </>
  )
}
