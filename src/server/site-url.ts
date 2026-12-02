import 'server-only'
import { headers } from 'next/headers'
import { publicEnv } from '@/config/env.public'

// The address printed in passport QR codes. Production sets NEXT_PUBLIC_SITE_URL; elsewhere (previews, localhost)
// it is the address the admin is using, which is also where that deploy's passports live.
export async function siteUrl() {
  if (publicEnv.NEXT_PUBLIC_SITE_URL) return publicEnv.NEXT_PUBLIC_SITE_URL.replace(/\/$/, '')
  const h = await headers()
  const host = h.get('x-forwarded-host') ?? h.get('host') ?? 'localhost:3000'
  const protocol = h.get('x-forwarded-proto') ?? (host.startsWith('localhost') ? 'http' : 'https')
  return `${protocol}://${host}`
}
