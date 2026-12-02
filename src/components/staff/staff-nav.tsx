import Link from 'next/link'
import type { Strings } from '@/lib/strings'

// The menu on every staff page. Committee links only for admins (the pages check again).
export function StaffNav({ t, isAdmin }: { t: Strings; isAdmin: boolean }) {
  const links: [string, string][] = [
    ['/teacher', t.myGroups],
    ['/teacher/logbook', t.logbook],
    ['/teacher/content', t.content],
    ...(isAdmin
      ? ([
          ['/admin/children', t.children],
          ['/admin/groups', t.groups],
          ['/admin/staff', t.staff],
          ['/admin/checklist', t.checklist],
          ['/admin/passports', t.passports],
          ['/admin/reports', t.reports],
          ['/admin/privacy', t.privacy],
        ] as [string, string][])
      : []),
  ]
  return (
    <nav className="row" aria-label={t.staff}>
      {links.map(([href, label]) => (
        <Link key={href} className="button secondary pill" href={href}>
          {label}
        </Link>
      ))}
    </nav>
  )
}
