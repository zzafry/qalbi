import { beforeEach, describe, expect, it, vi } from 'vitest'

// Access test: every admin Server Action must stop a caller who isn't an admin before touching data.
const requireAdmin = vi.fn()
const dal = vi.fn()
vi.mock('server-only', () => ({}))
vi.mock('next/cache', () => ({ refresh: vi.fn(), updateTag: vi.fn() }))
vi.mock('@/lib/i18n', () => ({ getStrings: async () => ({ t: {} }) }))
vi.mock('@/server/auth-guard', () => ({ requireAdmin }))
vi.mock('@/server/data/checklist', () => ({ createCriterion: dal, updateCriterion: dal }))
vi.mock('@/server/data/children', () => ({ createChild: dal, setChildGroup: dal }))
vi.mock('@/server/data/content', () => ({ CONTENT_TAG: 'content', createTopic: dal, deleteTopic: dal }))
vi.mock('@/server/data/groups', () => ({
  createGroup: dal,
  renameGroup: dal,
  deleteGroup: dal,
  setGroupFacilitators: dal,
}))
vi.mock('@/server/data/passports', () => ({ rotatePassportToken: dal }))
vi.mock('@/server/data/privacy', () => ({ deleteChild: dal, setRetentionDate: dal, deleteAllChildren: dal }))
vi.mock('@/server/data/staff', () => ({ createStaff: dal, setStaffPassword: dal, deleteStaff: dal }))
const actions = await import('./actions')

// Valid input for every action, so a rejection can only come from the auth check.
const form = new FormData()
for (const [key, value] of Object.entries({
  id: '1',
  name: 'Ali',
  level: 'basic',
  titleMs: 'Hukum Nun',
  titleEn: 'Rules of Nun',
  guardianName: 'Aminah',
  consentDate: '2026-12-01',
  groupId: '1',
  userId: 'user-1',
  email: 'staff@example.com',
  role: 'teacher',
  password: 'a-long-enough-password',
  nameMs: 'Makhraj',
  nameEn: 'Makhraj',
  maxScore: '3',
  position: '1',
  active: 'on',
  retentionDate: '2027-06-30',
})) {
  form.set(key, value)
}

describe('admin Server Actions', () => {
  beforeEach(() => {
    requireAdmin.mockReset().mockRejectedValue(new Error('NEXT_REDIRECT'))
    dal.mockReset().mockResolvedValue(true)
  })

  it.each(Object.entries(actions))('%s rejects a caller who is not an admin', async (_, action) => {
    await expect(action(null, form)).rejects.toThrow('NEXT_REDIRECT')
    expect(dal).not.toHaveBeenCalled()
  })

  it.each(Object.entries(actions))('%s works for an admin', async (_, action) => {
    requireAdmin.mockResolvedValue({ id: 'admin' })
    await expect(action(null, form)).resolves.toEqual({ ok: true })
    expect(dal).toHaveBeenCalledOnce()
  })
})
