import { describe, expect, it } from 'vitest'
import { masterySchema } from './records'

describe('masterySchema', () => {
  it('accepts 1 to 10 and treats empty as not rated', () => {
    expect(masterySchema.parse('7')).toBe(7)
    expect(masterySchema.parse('')).toBeNull()
    expect(masterySchema.parse(null)).toBeNull()
  })
  it('rejects values outside 1 to 10', () => {
    expect(masterySchema.safeParse('0').success).toBe(false)
    expect(masterySchema.safeParse('11').success).toBe(false)
    expect(masterySchema.safeParse('4.5').success).toBe(false)
  })
})
