import { describe, expect, it } from 'vitest'
import { hasRole } from './roles'

describe('hasRole', () => {
  it('lets a teacher into teacher pages only', () => {
    expect(hasRole('teacher', 'teacher')).toBe(true)
    expect(hasRole('teacher', 'admin')).toBe(false)
  })

  it('lets an admin in everywhere', () => {
    expect(hasRole('admin', 'teacher')).toBe(true)
    expect(hasRole('admin', 'admin')).toBe(true)
  })

  it('rejects a missing or unknown role', () => {
    for (const role of [undefined, null, '', 'parent', 'Admin']) {
      expect(hasRole(role, 'teacher')).toBe(false)
    }
  })
})
