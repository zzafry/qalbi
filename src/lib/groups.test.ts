import { describe, expect, it } from 'vitest'
import { facilitatorNames, groupLabel } from './groups'

describe('facilitatorNames', () => {
  it('lists names in brackets', () => {
    expect(facilitatorNames([{ name: 'Ali' }, { name: 'Siti' }])).toBe('(Ali, Siti)')
  })
  it('is empty with no facilitators', () => {
    expect(facilitatorNames([])).toBe('')
  })
})

describe('groupLabel', () => {
  it('adds the facilitators after the name', () => {
    expect(groupLabel({ name: 'Kumpulan A', facilitators: [{ name: 'Ali' }] })).toBe('Kumpulan A (Ali)')
  })
  it('is just the name when there are none', () => {
    expect(groupLabel({ name: 'Kumpulan A', facilitators: [] })).toBe('Kumpulan A')
  })
})
