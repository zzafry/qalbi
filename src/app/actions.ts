'use server'

import { cookies } from 'next/headers'
import { getStrings } from '@/lib/i18n'

export async function switchLanguage() {
  const { lang } = await getStrings()
  ;(await cookies()).set('lang', lang === 'ms' ? 'en' : 'ms', { maxAge: 60 * 60 * 24 * 400, path: '/' })
}
