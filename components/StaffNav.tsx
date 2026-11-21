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
  Menu,
  NotebookPen,
  Settings,
  ShieldCheck,
  SquarePen,
  Star,
  UserCheck,
  Users,
  Mic,
  X,
} from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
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

// Phones: a "Menu" button showing the current page, opening every page grouped. Desktop: an always-open sidebar.
export function StaffNav({ groups }: { groups: { title: string; links: NavLink[] }[] }) {
  const path = usePathname()
  const [open, setOpen] = useState(false)
  const exact = (href: string) => href === '/teacher' || href === '/admin'
  const isCurrent = (href: string) => (exact(href) ? path === href : path.startsWith(href))
  const current = groups.flatMap((g) => g.links).find((l) => isCurrent(l.href))

  return (
    <nav className={`staff-nav no-print${open ? ' open' : ''}`} aria-label="Staff">
      <div className="staff-nav-bar">
        <button type="button" className="secondary" aria-expanded={open} aria-controls="staff-links" onClick={() => setOpen(!open)}>
          {open ? <X size={22} aria-hidden /> : <Menu size={22} aria-hidden />} {open ? 'Close' : 'Menu'}
        </button>
        {current && <span className="staff-nav-current">{current.label}</span>}
      </div>
      <div id="staff-links" className="staff-links">
        {groups.map((group) => (
          <div key={group.title} className="nav-section">
            <span className="nav-group">{group.title}</span>
            {group.links.map(({ href, label, icon }) => {
              const Icon = ICONS[icon]
              return (
                <Link key={href} href={href} aria-current={isCurrent(href) ? 'page' : undefined} onClick={() => setOpen(false)}>
                  <Icon size={20} aria-hidden /> {label}
                </Link>
              )
            })}
          </div>
        ))}
        <form action={signOut} className="nav-section">
          <button className="signout">
            <LogOut size={20} aria-hidden /> Sign out
          </button>
        </form>
      </div>
    </nav>
  )
}
