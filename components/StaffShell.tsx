import { AppBar } from '@/components/AppBar'
import { type NavLink, StaffNav } from '@/components/StaffNav'
import type { Role } from '@/lib/auth'

const TEACHING: NavLink[] = [
  { href: '/teacher', label: 'Dashboard', icon: 'dashboard' },
  { href: '/teacher/queue', label: 'Recordings', icon: 'queue' },
  { href: '/teacher/live-log', label: 'Live & paper', icon: 'live' },
  { href: '/teacher/day1', label: 'Attendance', icon: 'attendance' },
  { href: '/teacher/independent', label: 'Independent use', icon: 'independent' },
  { href: '/teacher/day2', label: 'Day 2 follow-up', icon: 'day2' },
  { href: '/teacher/logbook', label: 'Log Book', icon: 'logbook' },
  { href: '/teacher/content', label: 'Content', icon: 'content' },
  { href: '/teacher/approve', label: 'Approve content', icon: 'approve' },
]

const ADMIN: NavLink[] = [
  { href: '/admin', label: 'Admin home', icon: 'dashboard' },
  { href: '/admin/participants', label: 'Participants', icon: 'participants' },
  { href: '/admin/rubric', label: 'Rubric', icon: 'rubric' },
  { href: '/admin/reports', label: 'Reports', icon: 'reports' },
  { href: '/admin/privacy', label: 'Privacy', icon: 'privacy' },
  { href: '/admin/settings', label: 'Settings', icon: 'settings' },
]

// Staff pages: chip row on phones, sidebar on desktop. Admins also teach (SPEC Decision 9).
export function StaffShell({ role, children }: { role: Role; children: React.ReactNode }) {
  const groups = [{ title: 'Teaching', links: TEACHING }, ...(role === 'admin' ? [{ title: 'Admin', links: ADMIN }] : [])]
  return (
    <>
      <AppBar />
      <div className="staff-shell">
        <StaffNav groups={groups} />
        <main className="staff-main">{children}</main>
      </div>
    </>
  )
}
