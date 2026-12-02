import { describe, expect, it } from 'vitest'
import { parseScores, scoreCriteria, totalScore } from './assessment'

const criteria = [
  { id: 1, nameMs: 'Makhraj', nameEn: 'Makhraj', maxScore: 3 },
  { id: 2, nameMs: 'Kelancaran', nameEn: 'Fluency', maxScore: 5 },
]

describe('scoreCriteria', () => {
  it('snapshots each criterion with its score', () => {
    const scores = { 1: '3', 2: '4' } as Record<number, string>
    expect(scoreCriteria(criteria, (id) => scores[id])).toEqual([
      { ...criteria[0], score: 3 },
      { ...criteria[1], score: 4 },
    ])
  })

  it('rejects a missing, out-of-range or non-whole score', () => {
    for (const bad of [undefined, null, '', '0', '4', '2.5', '-1', 'abc', 3]) {
      expect(scoreCriteria(criteria, (id) => (id === 1 ? bad : '1'))).toBeNull()
    }
  })

  it('rejects an empty checklist', () => {
    expect(scoreCriteria([], () => '1')).toBeNull()
  })
})

describe('parseScores and totalScore', () => {
  it('reads a saved snapshot, drops malformed entries, and totals it', () => {
    const saved = [{ ...criteria[0], score: 2 }, { id: 'x' }, null, { ...criteria[1], score: 5 }]
    const scores = parseScores(saved)
    expect(scores).toHaveLength(2)
    expect(totalScore(scores)).toEqual({ score: 7, max: 8 })
    expect(parseScores('not json')).toEqual([])
  })
})
