import { AdminNav } from '@/components/admin/admin-nav'
import { getStrings } from '@/lib/i18n'
import { requireAdmin } from '@/server/auth-guard'

export default async function AdminHome() {
  const user = await requireAdmin()
  const { t } = await getStrings()
  return (
    <main className="page stack">
      <h1>{t.committee}</h1>
      <p>
        {t.signedInAs} <strong>{user.name}</strong>
      </p>
      <AdminNav t={t} />
    </main>
  )
}
