import { beforeEach, describe, expect, it, vi } from 'vitest'

// Access test: every teacher Server Action must stop a caller who isn't staff before touching data.
const requireTeacher = vi.fn()
const dal = vi.fn()
vi.mock('server-only', () => ({}))
vi.mock('next/cache', () => ({ refresh: vi.fn(), updateTag: vi.fn() }))
vi.mock('@/lib/i18n', () => ({ getStrings: async () => ({ t: {} }) }))
vi.mock('@/server/auth-guard', () => ({ requireTeacher }))
vi.mock('@/server/data/facilitation', () => ({
  listActiveCriteria: async () => [{ id: 1, nameMs: 'a', nameEn: 'a', maxScore: 3 }],
  setAttendance: dal,
  saveAssessment: dal,
  saveActivity: dal,
  saveDecision: dal,
  saveFeedback: dal,
}))
vi.mock('@/server/data/content', () => ({
  CONTENT_TAG: 'content',
  updateTopic: dal,
  addAudio: dal,
  deleteAudio: dal,
}))
vi.mock('@/server/data/children', () => ({ createChild: dal }))
vi.mock('@/server/data/logbook', () => ({ createLogbookEntry: dal, deleteLogbookEntry: dal }))
const actions = await import('./actions')

// Valid input for every action, so a rejection can only come from the auth check.
const form = new FormData()
for (const [key, value] of Object.entries({
  id: '1',
  titleMs: 'Hukum Nun',
  titleEn: 'Rules of Nun',
  topicId: '1',
  surah: '114',
  ayah: '',
  session: 'teaching1',
  notes: '',
  childId: '1',
  present: 'true',
  kind: 'pre',
  note: '',
  score_1: '2',
  activity: 'hearing',
  completed: 'on',
  level: 'basic',
  decision: 'proficient',
  feedbackEnjoy: '3',
  feedbackGames: '2',
  feedbackLearnMore: '1',
  name: 'Aisyah',
  guardianName: 'Ahmad',
  consentDate: '2026-12-01',
  groupId: '1',
}))
  form.set(key, value)

describe('teacher Server Actions', () => {
  beforeEach(() => {
    requireTeacher.mockReset().mockRejectedValue(new Error('NEXT_REDIRECT'))
    dal.mockReset().mockResolvedValue(true)
  })

  it.each(Object.entries(actions))('%s rejects a caller who is not staff', async (_, action) => {
    await expect(action(null, form)).rejects.toThrow('NEXT_REDIRECT')
    expect(dal).not.toHaveBeenCalled()
  })

  it.each(Object.entries(actions))('%s works for a teacher', async (_, action) => {
    requireTeacher.mockResolvedValue({ id: 'teacher' })
    await expect(action(null, form)).resolves.toEqual({ ok: true })
    expect(dal).toHaveBeenCalledOnce()
  })
})
