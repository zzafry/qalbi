import { describe, expect, it } from 'vitest'
import { activeTab } from './nav'

const TABS = ['/teacher', '/teacher/logbook', '/teacher/content', '/admin']

describe('activeTab', () => {
  it('matches a tab exactly', () => {
    expect(activeTab('/teacher', TABS)).toBe('/teacher')
    expect(activeTab('/admin', TABS)).toBe('/admin')
  })

  it('matches the deepest tab that contains the path', () => {
    expect(activeTab('/teacher/logbook', TABS)).toBe('/teacher/logbook')
    expect(activeTab('/teacher/content/4', TABS)).toBe('/teacher/content')
    expect(activeTab('/teacher/child/3', TABS)).toBe('/teacher')
    expect(activeTab('/teacher/group/none', TABS)).toBe('/teacher')
    expect(activeTab('/admin/passports', TABS)).toBe('/admin')
  })

  it('does not match a path that only shares a prefix', () => {
    expect(activeTab('/teachers', TABS)).toBeNull()
    expect(activeTab('/administrator', TABS)).toBeNull()
  })

  it('returns null when no tab matches', () => {
    expect(activeTab('/learn', TABS)).toBeNull()
    expect(activeTab('/admin', ['/teacher'])).toBeNull()
  })
})
