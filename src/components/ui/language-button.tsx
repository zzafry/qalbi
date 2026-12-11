import { Languages } from 'lucide-react'
import { switchLanguage } from '@/app/actions'

// BM/EN switch (P9). The choice is a cookie, so it holds on every page, public and staff.
export function LanguageButton({ label }: { label: string }) {
  return (
    <form action={switchLanguage}>
      <button className="secondary pill">
        <Languages size={20} aria-hidden /> {label}
      </button>
    </form>
  )
}
