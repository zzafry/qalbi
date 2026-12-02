import { describe, expect, it } from 'vitest'
import { newPassportToken } from './passport-token'

describe('newPassportToken', () => {
  it('is 43 URL-safe characters and different every time', () => {
    const tokens = new Set(Array.from({ length: 1000 }, newPassportToken))
    expect(tokens.size).toBe(1000)
    for (const token of tokens) expect(token).toMatch(/^[A-Za-z0-9_-]{43}$/)
  })
})
