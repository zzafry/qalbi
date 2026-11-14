import { describe, expect, it } from 'vitest'
import { kpis, toCsv } from '@/lib/reports'

const participants = [
  { id: 'a', name: 'Aminah', level: 'graduated' as const },
  { id: 'b', name: 'Bakar', level: 'intermediate' as const },
  { id: 'c', name: 'Chik', level: 'basic' as const },
]

describe('kpis', () => {
  const k = kpis({
    participants,
    attendance: [
      { participant_id: 'a', session: 'day1', present: true },
      { participant_id: 'b', session: 'day1', present: true },
      { participant_id: 'c', session: 'day1', present: false },
      { participant_id: 'staff', session: 'day1', present: true },
    ],
    assessments: [
      { participant_id: 'a', source: 'baseline', checkpoint: null, decision: null, needed_help: false },
      { participant_id: 'a', source: 'submission', checkpoint: 'basic', decision: 'proficient', needed_help: false },
      { participant_id: 'b', source: 'live', checkpoint: 'basic', decision: 'proficient', needed_help: true },
      { participant_id: 'c', source: 'live', checkpoint: 'basic', decision: 'further_practice', needed_help: false },
    ],
    independentUse: [
      { participant_id: 'a', sbl: 1, independent: true },
      { participant_id: 'b', sbl: 1, independent: false },
    ],
    feedbackForms: [{ participant_id: 'a' }],
  })

  it('counts attendance only for participants', () => {
    expect(k.attendanceBySession.find((s) => s.session === 'day1')?.present).toBe(2)
  })

  it('measures baseline completion against Day 1 attendees', () => {
    expect(k.baseline).toEqual({ day1: 2, done: 1, percent: 50 })
  })

  it('counts only unaided Proficient decisions as passing', () => {
    expect(k.checkpoints[0]).toEqual({ level: 'basic', assessed: 3, passedUnaided: 1, percent: 33 })
    expect(k.checkpoints[1].percent).toBeNull()
  })

  it('reports independent use per SBL, feedback and graduates', () => {
    expect(k.independent[0]).toEqual({ sbl: 1, recorded: 2, independent: 1, percent: 50 })
    expect(k.feedback).toEqual({ eligible: 1, completed: 1, percent: 100 })
    expect(k.graduates).toEqual(['Aminah'])
  })
})

describe('toCsv', () => {
  it('quotes commas and quotes, and defuses formulas', () => {
    expect(toCsv([['Name', 'Note'], ['Ali, Abu', 'say "hi"'], ['=SUM(A1)', null]])).toBe(
      'Name,Note\r\n"Ali, Abu","say ""hi"""\r\n\'=SUM(A1),',
    )
  })
})
