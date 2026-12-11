'use client'

import { useFormStatus } from 'react-dom'
import { BrandLoader } from '@/components/ui/brand-loader'

// While signing in, the logo loader covers the screen; the facilitator page's own loader carries on after the redirect.
export function LoginPending({ label }: { label: string }) {
  const { pending } = useFormStatus()
  return pending ? <BrandLoader overlay label={label} /> : null
}
