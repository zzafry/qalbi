import { describe, expect, it } from 'vitest'
import { canBulkDelete } from './retention'

describe('canBulkDelete', () => {
  it('stays locked with no date, and before the date', () => {
    expect(canBulkDelete(null, '2027-07-01')).toBe(false)
    expect(canBulkDelete('2027-06-30', '2027-06-29')).toBe(false)
  })

  it('opens on the date and after', () => {
    expect(canBulkDelete('2027-06-30', '2027-06-30')).toBe(true)
    expect(canBulkDelete('2027-06-30', '2028-01-01')).toBe(true)
  })
})
