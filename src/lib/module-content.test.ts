import { describe, expect, it, vi } from 'vitest'
import { MODULE_TOPICS, markHukum } from '../../prisma/module-content'
import { ayahRefsIn } from '@/lib/ayah-text'
import { cleanNotes } from '@/lib/notes'
import { parseRef } from '@/lib/quran'

vi.mock('server-only', () => ({}))

const REF = /data-ayah="([^"]+)"/g
const refs = (html: string) => [...html.matchAll(REF)].map((m) => m[1])

describe('module topics (prisma/module-content.ts)', () => {
  it('has 16 topics with unique Malay titles', () => {
    expect(MODULE_TOPICS).toHaveLength(16)
    expect(new Set(MODULE_TOPICS.map((t) => t.titleMs)).size).toBe(16)
  })

  it('has notes in both languages, with the same examples', () => {
    for (const t of MODULE_TOPICS) {
      expect(t.notesMs, t.titleMs).not.toBe('')
      expect(t.notesEn, t.titleMs).not.toBe('')
      expect(refs(t.notesEn), t.titleMs).toEqual(refs(t.notesMs))
    }
  })

  it('has no placeholder left', () => {
    for (const t of MODULE_TOPICS) expect(t.notesMs + t.notesEn).not.toMatch(/<mark>|menunggu contoh/)
  })

  it('points every ▶ button at a real surah and ayah', () => {
    const all = MODULE_TOPICS.flatMap((t) => refs(t.notesMs))
    expect(all.length).toBeGreaterThanOrEqual(60)
    for (const ref of all) expect(parseRef(ref), ref).not.toBeNull()
  })

  it('survives the notes sanitiser with every ▶ button intact', () => {
    for (const t of MODULE_TOPICS) {
      for (const notes of [t.notesMs, t.notesEn]) {
        expect(ayahRefsIn(cleanNotes(notes)), t.titleMs).toEqual([...new Set(refs(notes))])
      }
    }
  })

  it('underlines only the letters of the hukum in every example word', () => {
    for (const t of MODULE_TOPICS) {
      for (const notes of [t.notesMs, t.notesEn]) {
        const items = [...cleanNotes(notes).matchAll(/<li><strong>(.*?)<\/strong>.*?data-ayah/g)]
        for (const [, word] of items) expect(word, t.titleMs).toMatch(/^[^<]*<u>[^<]+<\/u>[^<]*$/)
      }
    }
    expect(markHukum('مِنْ عَلَقٍ', 'نْ عَ')).toBe('مِ<u>نْ عَ</u>لَقٍ')
    expect(() => markHukum('مَا', 'لَ')).toThrow()
  })
})
