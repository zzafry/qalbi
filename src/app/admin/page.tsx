import { getStrings } from '@/lib/i18n'
import { requireAdmin } from '@/server/auth-guard'

// Placeholder until task 3.1 (Children and groups).
export default async function AdminHome() {
  const user = await requireAdmin()
  const { t } = await getStrings()
  return (
    <main className="page stack">
      <h1>{t.committee}</h1>
      <p>
        {t.signedInAs} <strong>{user.name}</strong>
      </p>
    </main>
  )
}
