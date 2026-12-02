import { describe, expect, it } from 'vitest'
import { canApprove } from './content'

describe('canApprove', () => {
  const pending = { approvedAt: null, lastEditedById: 'ali' }

  it('lets another teacher approve a pending edit, but not the editor', () => {
    expect(canApprove(pending, 'siti')).toBe(true)
    expect(canApprove(pending, 'ali')).toBe(false)
  })

  it('has nothing to approve once approved', () => {
    expect(canApprove({ approvedAt: new Date(), lastEditedById: 'ali' }, 'siti')).toBe(false)
  })

  it('lets anyone approve when the editor is unknown (seeded, or their account was deleted)', () => {
    expect(canApprove({ approvedAt: null, lastEditedById: null }, 'siti')).toBe(true)
  })
})
