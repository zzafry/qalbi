'use server'

import { redirect } from 'next/navigation'
import { homeFor, type Role } from '@/lib/auth'
import { createClient } from '@/lib/supabase/server'

// Teachers and admins log in with email and password (SPEC Decision 3).
export async function signIn(_: string | null, form: FormData) {
  const supabase = await createClient()
  const { data, error } = await supabase.auth.signInWithPassword({
    email: String(form.get('email')).trim(),
    password: String(form.get('password')),
  })
  if (error) return 'Wrong email or password.'
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', data.user.id).single()
  const role = profile?.role as Role | undefined
  if (!role || role === 'participant') {
    await supabase.auth.signOut()
    return 'This is not a teacher or admin account.'
  }
  redirect(homeFor(role))
}
