import type { Metadata } from 'next'
import { AppBar } from '@/components/public/app-bar'
import { getStrings } from '@/lib/i18n'
import { LoginForm } from './login-form'
import { BackLink } from '@/components/ui/back-link'

export const metadata: Metadata = { robots: { index: false } }

export default async function LoginPage() {
  const { t } = await getStrings()
  return (
    <>
      <AppBar />
      <main className="page">
        <BackLink href="/" label={t.home} />
        <div className="card stack login-card">
          <h1>{t.staffLogin}</h1>
          <LoginForm t={t} />
        </div>
      </main>
    </>
  )
}
