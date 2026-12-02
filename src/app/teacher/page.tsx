import Link from 'next/link'
import { getStrings } from '@/lib/i18n'
import { requireTeacher } from '@/server/auth-guard'
import { logOut } from '../login/actions'

// Placeholder until task 3.2 (My group).
export default async function TeacherHome() {
  const user = await requireTeacher()
  const { t } = await getStrings()
  return (
    <main className="page stack">
      <p>
        {t.signedInAs} <strong>{user.name}</strong>
      </p>
      {user.role === 'admin' && (
        <Link className="button" href="/admin">
          {t.committee}
        </Link>
      )}
      <form action={logOut}>
        <button className="secondary">{t.logOut}</button>
      </form>
    </main>
  )
}
