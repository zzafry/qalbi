import { describe, expect, it } from 'vitest'
import { cardUrl, newLoginCode, newPassword, parseCardHash } from '@/lib/card'

describe('QR card', () => {
  it('round-trips a generated card link', () => {
    const code = newLoginCode()
    const password = newPassword()
    const hash = new URL(cardUrl('https://qalbi.example', code, password)).hash
    expect(parseCardHash(hash)).toEqual({ code, password })
  })

  it('rejects damaged or empty hashes', () => {
    expect(parseCardHash('')).toBeNull()
    expect(parseCardHash('#abc.def')).toBeNull()
    expect(parseCardHash(`#${newLoginCode()}.${newPassword().slice(1)}`)).toBeNull()
  })
})
