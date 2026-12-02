import { beforeEach, describe, expect, it, vi } from 'vitest'
import { newPassportToken } from '@/lib/passport-token'

const findUnique = vi.fn()
vi.mock('server-only', () => ({}))
vi.mock('@/server/auth-guard', () => ({ requireAdmin: vi.fn() }))
vi.mock('@/server/db', () => ({ db: { child: { findUnique } } }))
const { getPassportByToken } = await import('./passports')

const child = {
  name: 'Ali',
  group: { name: 'Group A' },
  attendance: { present: true },
  assessments: [{ kind: 'pre', scores: [{ id: 1, nameMs: 'a', nameEn: 'a', maxScore: 3, score: 2 }] }],
  activities: [{ activity: 'hearing' }],
  decisions: [],
  feedback: null,
}

describe('getPassportByToken', () => {
  beforeEach(() => findUnique.mockReset())

  it('looks up the exact token and returns only passport fields', async () => {
    const token = newPassportToken()
    findUnique.mockResolvedValue(child)
    const passport = await getPassportByToken(token)
    expect(findUnique).toHaveBeenCalledWith(expect.objectContaining({ where: { passportToken: token } }))
    expect(passport).toMatchObject({ name: 'Ali', group: 'Group A', pre: { score: 2, max: 3 }, post: null })
    expect(JSON.stringify(passport)).not.toMatch(/guardian|token/i)
  })

  it('returns the same null for an unknown (wrong or replaced) token', async () => {
    findUnique.mockResolvedValue(null)
    expect(await getPassportByToken(newPassportToken())).toBeNull()
  })

  it('never queries the database for something that is not a token', async () => {
    for (const bad of ['', 'abc', `${newPassportToken()}x`, "' OR 1=1 --"]) {
      expect(await getPassportByToken(bad)).toBeNull()
    }
    expect(findUnique).not.toHaveBeenCalled()
  })
})
