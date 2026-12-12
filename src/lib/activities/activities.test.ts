import { describe, expect, it } from 'vitest'
import { HUKUM_MAD_CARDS } from './hukum-mad'
import { MAKHRAJ_PLACES, MAKHRAJ_SETS, placesOf } from './makhraj'
import { QALQALAH_CARDS } from './qalqalah'
import { RECITER_CARDS, RECITER_TYPES } from './reciter'
import { parseRef } from '@/lib/quran'
import { highlightFocus } from '@/lib/activities/highlight'

const DECKS = { reciter: RECITER_CARDS, hukumMad: HUKUM_MAD_CARDS, qalqalah: QALQALAH_CARDS }

describe('activity cards', () => {
  it('has every card of the committee files', () => {
    expect([RECITER_CARDS.length, HUKUM_MAD_CARDS.length, QALQALAH_CARDS.length, MAKHRAJ_SETS.length]).toEqual([
      10, 15, 15, 4,
    ])
  })

  it.each(Object.entries(DECKS))('%s: every card names a real ayah and has an answer in both languages', (_, cards) => {
    for (const card of cards) {
      expect(parseRef(card.ref), card.ref).not.toBeNull()
      expect(card.focus, card.ref).toMatch(/[؀-ۿ]/)
      for (const text of [card.answer, ...card.details]) {
        expect(text.ms, card.ref).not.toBe('')
        expect(text.en, card.ref).not.toBe('')
      }
    }
  })

  it('has every Dengar answer among its six choices', () => {
    for (const card of RECITER_CARDS)
      expect(
        RECITER_TYPES.map((t) => t.ms),
        card.ref,
      ).toContain(card.answer.ms)
  })

  it('gives each makhraj letter its places, two for letters like ن', () => {
    expect(placesOf(MAKHRAJ_SETS[0], 'ن')).toEqual(['lisan', 'khaisyum'])
    expect(placesOf(MAKHRAJ_SETS[0], 'ع')).toEqual(['halq'])
  })

  it('gives every makhraj set 6 letters, each placed at least once', () => {
    for (const set of MAKHRAJ_SETS) {
      expect(set.letters).toHaveLength(6)
      const placed = MAKHRAJ_PLACES.flatMap((p) => set.answer[p])
      for (const letter of set.letters) expect(placed, letter).toContain(letter)
    }
  })
})

describe('highlightFocus', () => {
  it('marks the focus inside the ayah and escapes the rest', () => {
    expect(highlightFocus('وَإِذَا ٱلْبِحَارُ فُجِّرَتْ', 'ٱلْبِحَارُ')).toBe('وَإِذَا <mark>ٱلْبِحَارُ</mark> فُجِّرَتْ')
    expect(highlightFocus('a < b', 'x')).toBe('a &lt; b')
  })

  it('marks the last match, so طَبَقٍ after طَبَقًا is the one shown', () => {
    expect(highlightFocus('لَتَرْكَبُنَّ طَبَقًا عَن طَبَقٍ', 'طَبَقٍ')).toBe('لَتَرْكَبُنَّ طَبَقًا عَن <mark>طَبَقٍ</mark>')
  })
})
