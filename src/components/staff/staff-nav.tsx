import { FileText, LayoutGrid, NotebookPen, Users } from 'lucide-react'
import type { Strings } from '@/lib/strings'
import { StaffTabs } from './staff-tabs'

// The bottom tab bar on every staff page: three tabs for facilitators, plus one Committee tab for admins that opens
// the committee menu (/admin), so the phone screen starts with the page itself, not a block of buttons.
export function StaffNav({ t, isAdmin }: { t: Strings; isAdmin: boolean }) {
  const tabs = [
    { href: '/teacher', label: t.groups, icon: <Users aria-hidden /> },
    { href: '/teacher/logbook', label: t.logbook, icon: <NotebookPen aria-hidden /> },
    { href: '/teacher/content', label: t.content, icon: <FileText aria-hidden /> },
    ...(isAdmin ? [{ href: '/admin', label: t.committee, icon: <LayoutGrid aria-hidden /> }] : []),
  ]
  return (
    <nav className="tab-bar" aria-label={t.staff} style={{ gridTemplateColumns: `repeat(${tabs.length}, 1fr)` }}>
      <StaffTabs tabs={tabs} />
    </nav>
  )
}
