import { ChevronLeft } from 'lucide-react'
import Link from 'next/link'
import { getStrings } from '@/lib/i18n'

export async function BackHome({ href = '/home' }: { href?: string }) {
  const { t } = await getStrings()
  return (
    <Link href={href} className="back no-print">
      <ChevronLeft size={28} aria-hidden /> {t.back}
    </Link>
  )
}
