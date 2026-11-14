import { cookies } from 'next/headers'
import { type Lang, strings } from '@/lib/strings'

export async function getStrings() {
  const lang: Lang = (await cookies()).get('lang')?.value === 'en' ? 'en' : 'ms'
  return { lang, t: strings[lang] }
}
