'use server'

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { getStrings } from '@/lib/i18n'
import { createClient } from '@/lib/supabase/server'

export async function switchLanguage() {
  const { lang } = await getStrings()
  ;(await cookies()).set('lang', lang === 'ms' ? 'en' : 'ms', { maxAge: 60 * 60 * 24 * 400, path: '/' })
}

export async function signOut() {
  await (await createClient()).auth.signOut()
  redirect('/')
}
