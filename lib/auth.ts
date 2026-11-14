import { redirect } from 'next/navigation'
import { cache } from 'react'
import type { Level } from '@/lib/progression'
import { createClient } from '@/lib/supabase/server'

export type Role = 'participant' | 'teacher' | 'admin'
export type Profile = {
  id: string
  name: string
  role: Role
  level: Level
  login_code: string | null
  consent_at: string | null
  consent_witness: string | null
  recording_consent_at: string | null
}

export const homeFor = (role: Role) => (role === 'participant' ? '/home' : role === 'admin' ? '/admin' : '/teacher')

// Cached per request, so layouts and pages share one lookup.
export const getSession = cache(async () => {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { supabase, profile: null }
  const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single()
  return { supabase, profile: data as Profile | null }
})

// Convenience redirect only; RLS is the real gate.
export async function requireRole(...roles: Role[]) {
  const { supabase, profile } = await getSession()
  if (!profile) redirect('/')
  if (!roles.includes(profile.role)) redirect(homeFor(profile.role))
  return { supabase, profile }
}
