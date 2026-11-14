import { describe, expect, it } from 'vitest'
import { strings } from '@/lib/strings'

describe('strings', () => {
  it('has every key in both Malay and English', () => {
    expect(Object.keys(strings.en).sort()).toEqual(Object.keys(strings.ms).sort())
  })

  it('has no empty text', () => {
    for (const lang of [strings.ms, strings.en]) {
      for (const text of Object.values(lang)) expect(text.trim()).not.toBe('')
    }
  })
})
