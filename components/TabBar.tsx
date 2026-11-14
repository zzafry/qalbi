'use client'

import { BookOpen, Headphones, House, IdCard, Mic } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const TABS = [
  ['/home', House],
  ['/learn', BookOpen],
  ['/listen', Headphones],
  ['/submit', Mic],
  ['/passport', IdCard],
] as const

// Participant navigation: always-visible labelled icons at thumb height.
export function TabBar({ labels }: { labels: [string, string, string, string, string] }) {
  const path = usePathname()
  return (
    <nav className="tab-bar" aria-label="QALBI">
      {TABS.map(([href, Icon], i) => (
        <Link key={href} href={href} aria-current={path === href || path.startsWith(`${href}/`) ? 'page' : undefined}>
          <Icon size={28} aria-hidden />
          {labels[i]}
        </Link>
      ))}
    </nav>
  )
}
