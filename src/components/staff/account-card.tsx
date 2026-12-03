import { LogOut } from 'lucide-react'
import { logOut } from '@/app/login/actions'
import type { Strings } from '@/lib/strings'

// Who is signed in, with a small log-out button beside it, instead of a full-width button on its own.
export function AccountCard({ user, t }: { user: { name: string; role: string }; t: Strings }) {
  return (
    <section className="card account-card" aria-label={t.signedInAs}>
      <span className="avatar" aria-hidden>
        {user.name.trim().charAt(0).toUpperCase() || '?'}
      </span>
      <span className="grow">
        <strong>{user.name}</strong>
        <span className="muted small">{user.role === 'admin' ? t.roleAdmin : t.roleTeacher}</span>
      </span>
      <form action={logOut}>
        <button className="secondary pill">
          <LogOut size={18} aria-hidden /> {t.logOut}
        </button>
      </form>
    </section>
  )
}
