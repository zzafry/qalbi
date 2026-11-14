import { describe, expect, it } from 'vitest'
import { retentionPassed } from '@/lib/privacy'

describe('retentionPassed', () => {
  it('allows the bulk delete from 1 March 2027, not before', () => {
    expect(retentionPassed('2027-02-28')).toBe(false)
    expect(retentionPassed('2027-03-01')).toBe(true)
  })
})
