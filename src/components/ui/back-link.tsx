import Link from 'next/link'

// The "← Kembali" link at the top of a page. It always goes to the page above, so it also works when the page was
// opened straight from a link.
export function BackLink({ href, label }: { href: string; label: string }) {
  return (
    <Link className="back no-print" href={href}>
      ← {label}
    </Link>
  )
}
