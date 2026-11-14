'use client'

import {
  BarChart3,
  BookOpenCheck,
  CalendarCheck,
  ClipboardList,
  FileAudio,
  LayoutDashboard,
  ListChecks,
  LogOut,
  NotebookPen,
  Settings,
  ShieldCheck,
  SquarePen,
  Star,
  UserCheck,
  Users,
  Mic,
} from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut } from '@/app/actions'

const ICONS = {
  dashboard: LayoutDashboard,
  queue: FileAudio,
  live: Mic,
  attendance: CalendarCheck,
  day2: ClipboardList,
  logbook: NotebookPen,
  independent: UserCheck,
  approve: BookOpenCheck,
  participants: Users,
  content: SquarePen,
  rubric: Star,
  reports: BarChart3,
  privacy: ShieldCheck,
  settings: Settings,
  checklist: ListChecks,
}

export type NavLink = { href: string; label: string; icon: keyof typeof ICONS }

export function StaffNav({ groups }: { groups: { title: string; links: NavLink[] }[] }) {
  const path = usePathname()
  const exact = (href: string) => href === '/teacher' || href === '/admin'
  return (
    <nav className="staff-nav no-print" aria-label="Staff">
      {groups.map((group) => (
        <div key={group.title} style={{ display: 'contents' }}>
          <span className="nav-group">{group.title}</span>
          {group.links.map(({ href, label, icon }) => {
            const Icon = ICONS[icon]
            const current = exact(href) ? path === href : path.startsWith(href)
            return (
              <Link key={href} href={href} aria-current={current ? 'page' : undefined}>
                <Icon size={20} aria-hidden /> {label}
              </Link>
            )
          })}
        </div>
      ))}
      <form action={signOut} style={{ display: 'contents' }}>
        <button>
          <LogOut size={20} aria-hidden /> Sign out
        </button>
      </form>
    </nav>
  )
}
