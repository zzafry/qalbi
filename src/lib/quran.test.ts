import { describe, expect, it, vi } from 'vitest'
import { alafasyUrl, firstSurahIn, isValidRef, parseRef, refLabel, SURAHS } from '@/lib/quran'

vi.mock('server-only', () => ({}))
const { cleanNotes } = await import('@/lib/notes')

describe('surah list', () => {
  it('has 114 surahs and 6236 ayahs', () => {
    expect(SURAHS).toHaveLength(114)
    expect(SURAHS.reduce((sum, s) => sum + s.ayahs, 0)).toBe(6236)
    expect(SURAHS[105]).toEqual({ number: 106, name: 'Quraisy', ayahs: 4 })
  })

  it('builds Alafasy links for one ayah or a whole surah', () => {
    expect(alafasyUrl(106, 4)).toBe('https://everyayah.com/data/Alafasy_64kbps/106004.mp3')
    expect(alafasyUrl(1, null)).toBe('https://server8.mp3quran.net/afs/001.mp3')
    expect(() => alafasyUrl(106, 5)).toThrow()
    expect(() => alafasyUrl(115)).toThrow()
  })

  it('validates and labels references', () => {
    expect(isValidRef(114, 6)).toBe(true)
    expect(isValidRef(114, 7)).toBe(false)
    expect(isValidRef(0)).toBe(false)
    expect(parseRef('106:4')).toEqual({ surah: 106, ayah: 4 })
    expect(parseRef('106:9')).toBeNull()
    expect(parseRef('javascript:1')).toBeNull()
    expect(refLabel(106, 4)).toBe('Quraisy 106:4')
    expect(refLabel(106)).toBe('Surah Quraisy (106)')
  })

  it("finds each topic's first surah from its range text (seed data)", () => {
    expect(firstSurahIn('Surah al-Nas – Surah al-Dhuha')).toBe(114)
    expect(firstSurahIn("Surah al-A'la – Surah al-Insyiqaq")).toBe(87)
    expect(firstSurahIn('Surah al-Infitar & Surah al-Mutaffifin')).toBe(82)
    expect(firstSurahIn("Surah al-Takwir – Surah 'Abasa")).toBe(81)
    expect(firstSurahIn("Surah al-Nazi'at")).toBe(79)
    expect(firstSurahIn("Surah al-Naba'")).toBe(78)
    expect(firstSurahIn('nothing here')).toBeNull()
  })
})

describe('ayah play buttons in notes', () => {
  it('keeps a valid button and forces type="button"', () => {
    expect(cleanNotes('<p>مَنْ ءَامَنَ <button data-ayah="106:4" onclick="x()">▶ Quraisy 106:4</button></p>')).toBe(
      '<p>مَنْ ءَامَنَ <button type="button" data-ayah="106:4">▶ Quraisy 106:4</button></p>',
    )
  })

  it('turns buttons with a bad or missing reference into plain text', () => {
    expect(cleanNotes('<p><button data-ayah="999:1">x</button><button type="submit">y</button></p>')).toBe('<p>xy</p>')
  })
})
