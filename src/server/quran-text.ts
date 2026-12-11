import 'server-only'
import { cacheLife } from 'next/cache'
import { z } from 'zod'
import type { AyahLine } from '@/lib/ayah-text'
import { isValidRef } from '@/lib/quran'

// Uthmani text from quran.com's free public API, linked by reference like the audio (never typed in by hand).
// The text never changes, so a successful answer is cached for as long as possible. A failure throws inside the
// cache, so it isn't cached and the next visit tries again.
const API = 'https://api.quran.com/api/v4/quran/verses/uthmani'

const response = z.object({
  verses: z.array(z.object({ verse_key: z.string().regex(/^\d{1,3}:\d{1,3}$/), text_uthmani: z.string() })),
})

async function fetchVerses(surah: number, ayah: number | null): Promise<AyahLine[]> {
  'use cache'
  cacheLife('max')
  const query = ayah ? `verse_key=${surah}:${ayah}` : `chapter_number=${surah}`
  const res = await fetch(`${API}?${query}`, { signal: AbortSignal.timeout(8000) })
  if (!res.ok) throw new Error(`quran.com answered ${res.status}`)
  const lines = response
    .parse(await res.json())
    .verses.map((v) => ({ ayah: Number(v.verse_key.split(':')[1]), text: v.text_uthmani.trim() }))
  if (lines.length === 0) throw new Error('quran.com returned no verses')
  return lines
}

/** One ayah, or every ayah of the surah when `ayah` is empty. Null when the reference is invalid or quran.com fails. */
export async function getAyahLines(surah: number, ayah?: number | null): Promise<AyahLine[] | null> {
  if (!isValidRef(surah, ayah)) return null
  try {
    return await fetchVerses(surah, ayah ?? null)
  } catch {
    return null
  }
}
