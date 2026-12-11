import { describe, expect, it } from 'vitest'
import { newRound } from './rounds'

describe('newRound', () => {
  it('shows every card exactly once per round', () => {
    for (let n = 0; n < 50; n++) expect([...newRound(10)].sort((a, b) => a - b)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9])
  })

  it('never opens a round with the card that was just shown', () => {
    for (let last = 0; last < 10; last++) for (let n = 0; n < 50; n++) expect(newRound(10, last)[0]).not.toBe(last)
  })

  it('handles a deck of one card', () => {
    expect(newRound(1, 0)).toEqual([0])
  })
})
