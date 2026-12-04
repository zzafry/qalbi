'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Suspense } from 'react'
import { activeTab } from '@/lib/nav'

type Tab = { href: string; label: string; icon: React.ReactNode }

// The pathname of a dynamic route (e.g. /teacher/child/[id]) is only known at request time, so the highlighted tab
// renders inside Suspense; the fallback shows the same links with none highlighted.
export function StaffTabs({ tabs }: { tabs: Tab[] }) {
  return (
    <Suspense fallback={<TabLinks tabs={tabs} active={null} />}>
      <CurrentTabLinks tabs={tabs} />
    </Suspense>
  )
}

function CurrentTabLinks({ tabs }: { tabs: Tab[] }) {
  const pathname = usePathname()
  return (
    <TabLinks
      tabs={tabs}
      active={activeTab(
        pathname,
        tabs.map((tab) => tab.href),
      )}
    />
  )
}

function TabLinks({ tabs, active }: { tabs: Tab[]; active: string | null }) {
  return tabs.map((tab) => (
    <Link key={tab.href} href={tab.href} aria-current={tab.href === active ? 'page' : undefined}>
      {tab.icon}
      {tab.label}
    </Link>
  ))
}
