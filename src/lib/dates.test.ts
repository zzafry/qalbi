import { describe, expect, it } from 'vitest'
import { klDate, klDateToUtc } from './dates'

describe('Malaysian dates', () => {
  it('rolls over at midnight in Malaysia, not UTC', () => {
    expect(klDate(new Date('2026-12-11T15:59:59Z'))).toBe('2026-12-11')
    expect(klDate(new Date('2026-12-11T16:00:00Z'))).toBe('2026-12-12')
  })

  it('turns a date into the UTC instant at its start, and back', () => {
    expect(klDateToUtc('2026-12-12').toISOString()).toBe('2026-12-11T16:00:00.000Z')
    expect(klDate(klDateToUtc('2026-12-12'))).toBe('2026-12-12')
  })
})
