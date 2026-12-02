import Link from 'next/link'
import type { Strings } from '@/lib/strings'

export function AdminNav({ t }: { t: Strings }) {
  return (
    <nav className="row" aria-label={t.committee}>
      <Link className="button secondary pill" href="/admin/children">
        {t.children}
      </Link>
      <Link className="button secondary pill" href="/admin/groups">
        {t.groups}
      </Link>
      <Link className="button secondary pill" href="/admin/staff">
        {t.staff}
      </Link>
    </nav>
  )
}
