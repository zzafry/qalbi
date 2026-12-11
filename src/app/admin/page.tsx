import {
  Baby,
  BookOpen,
  ChartColumn,
  ChevronRight,
  IdCard,
  ListChecks,
  Printer,
  ShieldCheck,
  UsersRound,
} from 'lucide-react'
import Link from 'next/link'
import { AccountCard } from '@/components/staff/account-card'
import { StaffNav } from '@/components/staff/staff-nav'
import { LanguageButton } from '@/components/ui/language-button'
import { getStrings } from '@/lib/i18n'
import { requireAdmin } from '@/server/auth-guard'
import { BackLink } from '@/components/ui/back-link'

// The committee menu, opened from the Committee tab. Listed in the order the committee works: before the day, then after.
export default async function AdminHome() {
  const user = await requireAdmin()
  const { t } = await getStrings()
  const links = [
    { href: '/admin/guide', label: t.adminGuide, icon: BookOpen },
    { href: '/admin/children', label: t.children, icon: Baby },
    { href: '/admin/groups', label: t.groups, icon: UsersRound },
    { href: '/admin/staff', label: t.staff, icon: IdCard },
    { href: '/admin/checklist', label: t.checklist, icon: ListChecks },
    { href: '/admin/passports', label: t.passports, icon: Printer },
    { href: '/admin/reports', label: t.reports, icon: ChartColumn },
    { href: '/admin/privacy', label: t.privacy, icon: ShieldCheck },
  ]
  return (
    <main className="page stack">
      <StaffNav t={t} isAdmin />
      <BackLink href="/teacher" label={t.myGroups} />
      <div className="row between">
        <h1>{t.committee}</h1>
        <LanguageButton label={t.switchLanguage} />
      </div>
      <ul className="menu-list">
        {links.map(({ href, label, icon: Icon }) => (
          <li key={href}>
            <Link href={href}>
              <Icon size={22} aria-hidden />
              <span className="grow">{label}</span>
              <ChevronRight size={20} aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
      <AccountCard user={user} t={t} />
    </main>
  )
}
