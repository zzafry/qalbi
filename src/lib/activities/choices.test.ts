import { describe, expect, it } from 'vitest'
import { threeChoices } from './choices'
import { HUKUM_MAD_CARDS, HUKUM_MAD_TYPES } from './hukum-mad'

describe('threeChoices', () => {
  it('gives every Hukum Mad card three different options, exactly one of them right', () => {
    HUKUM_MAD_CARDS.forEach((card, i) => {
      const choices = threeChoices(card.answer, HUKUM_MAD_TYPES, i)
      expect(choices).toHaveLength(3)
      expect(new Set(choices.map((c) => c.label.ms)).size).toBe(3)
      expect(choices.filter((c) => c.correct).map((c) => c.label)).toEqual([card.answer])
    })
  })

  it('moves the right answer around', () => {
    const places = HUKUM_MAD_CARDS.map((card, i) =>
      threeChoices(card.answer, HUKUM_MAD_TYPES, i).findIndex((c) => c.correct),
    )
    expect(new Set(places)).toEqual(new Set([0, 1, 2]))
  })
})
