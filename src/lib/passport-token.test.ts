import { describe, expect, it } from 'vitest'
import { isPassportToken, newPassportToken } from './passport-token'

describe('newPassportToken', () => {
  it('is 43 URL-safe characters and different every time', () => {
    const tokens = new Set(Array.from({ length: 1000 }, newPassportToken))
    expect(tokens.size).toBe(1000)
    for (const token of tokens) expect(isPassportToken(token)).toBe(true)
  })

  it('rejects anything that is not exactly a token', () => {
    const token = newPassportToken()
    for (const bad of ['', token.slice(1), token + 'a', token.slice(1) + '/', token.slice(1) + '=', '../' + token]) {
      expect(isPassportToken(bad)).toBe(false)
    }
  })
})
