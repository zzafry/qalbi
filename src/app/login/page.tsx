import type { Metadata } from 'next'
import { AppBar } from '@/components/public/app-bar'
import { getStrings } from '@/lib/i18n'
import { LoginForm } from './login-form'

export const metadata: Metadata = { robots: { index: false } }

export default async function LoginPage() {
  const { t } = await getStrings()
  return (
    <>
      <AppBar />
      <main className="page">
        <div className="card stack login-card">
          <h1>{t.staffLogin}</h1>
          <LoginForm t={t} />
        </div>
      </main>
    </>
  )
}
