import { describe, expect, it } from 'vitest'
import { facilitatorNames, groupLabel, shortName } from './groups'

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

describe('shortName', () => {
  it('keeps a short name whole', () => {
    expect(shortName('Iman Zafri')).toBe('Iman Zafri')
  })
  it('takes the first word of a long name', () => {
    expect(shortName('Zakwan bin Abdullah')).toBe('Zakwan')
  })
  it('takes the second word after a common prefix', () => {
    expect(shortName('Muhammad Adib bin Zakwan')).toBe('Adib')
    expect(shortName('Nur Aisyah binti Ahmad')).toBe('Aisyah')
    expect(shortName('Mohd. Hafiz bin Ali')).toBe('Hafiz')
  })
  it('is used in the bracket list', () => {
    expect(facilitatorNames([{ name: 'Siti Nurhaliza binti Tarudin' }, { name: 'Ali' }])).toBe('(Nurhaliza, Ali)')
  })
})
