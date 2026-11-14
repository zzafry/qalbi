import Link from 'next/link'
import { signOut } from '@/app/actions'

export function StaffNav({ links }: { links: [href: string, label: string][] }) {
  return (
    <nav className="staff-nav">
      {links.map(([href, label]) => (
        <Link key={href} href={href}>
          {label}
        </Link>
      ))}
      <form action={signOut}>
        <button className="link">Sign out</button>
      </form>
    </nav>
  )
}
