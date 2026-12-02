import { describe, expect, it } from 'vitest'
import { buildReport, type ReportChild, reportRows } from './reports'

const base: ReportChild = {
  name: 'x',
  group: 'A',
  present: true,
  pre: null,
  post: null,
  activities: [],
  decisions: [],
  feedback: null,
}
const ALL = ['qalbi_intro', 'hearing', 'sight', 'touch', 'smell', 'group_recitation'] as const

// A small day: Ali did everything, Siti missed Smell, Abu was absent.
const fixture: ReportChild[] = [
  {
    ...base,
    name: 'Ali',
    pre: { score: 6, max: 12 },
    post: { score: 9, max: 12 },
    activities: [...ALL],
    decisions: [
      { level: 'basic', decision: 'proficient', neededHelp: false },
      { level: 'intermediate', decision: 'proficient', neededHelp: true },
      { level: 'advanced', decision: 'further_practice', neededHelp: false },
    ],
    feedback: { feedbackEnjoy: 3, feedbackGames: 2 },
  },
  {
    ...base,
    name: 'Siti',
    pre: { score: 8, max: 12 },
    post: { score: 8, max: 12 },
    activities: ['qalbi_intro', 'hearing', 'sight', 'touch', 'group_recitation'],
    decisions: [{ level: 'basic', decision: 'proficient', neededHelp: false }],
    feedback: { feedbackEnjoy: 2, feedbackGames: 2 },
  },
  { ...base, name: 'Abu', present: false, pre: { score: 3, max: 12 } },
]

describe('buildReport', () => {
  const report = buildReport(fixture)

  it('counts registration, attendance and completion (4 activities + recitation)', () => {
    expect(report).toMatchObject({ registered: 3, attended: 2, completed: 1 })
  })

  it('counts participation per activity', () => {
    const count = Object.fromEntries(report.activities.map((a) => [a.activity, a.count]))
    expect(count).toEqual({ qalbi_intro: 2, hearing: 2, sight: 2, touch: 2, smell: 1, group_recitation: 2 })
  })

  it('compares pre and post only for children who have both', () => {
    expect(report.assessments).toEqual({
      pre: 3,
      post: 2,
      both: 2,
      averagePre: (6 / 12 + 8 / 12) / 2,
      averagePost: (9 / 12 + 8 / 12) / 2,
      improved: 1,
    })
  })

  it('counts Proficient without extra guidance per level', () => {
    expect(report.levels).toEqual([
      { level: 'basic', decided: 2, unaided: 2, share: 1 },
      { level: 'intermediate', decided: 1, unaided: 0, share: 0 },
      { level: 'advanced', decided: 1, unaided: 0, share: 0 },
    ])
  })

  it('counts feedback and averages each question', () => {
    expect(report.feedback).toEqual({
      given: 2,
      averages: [
        { question: 'feedbackEnjoy', average: 2.5 },
        { question: 'feedbackGames', average: 2 },
      ],
    })
  })

  it('handles a day with no children', () => {
    const empty = buildReport([])
    expect(empty.assessments.averagePre).toBeNull()
    expect(empty.levels.every((l) => l.share === null)).toBe(true)
  })
})

describe('reportRows', () => {
  it('has a header and one row per child', () => {
    const rows = reportRows(fixture)
    expect(rows).toHaveLength(4)
    expect(rows[1].slice(0, 5)).toEqual(['Ali', 'A', 'yes', '6/12', '9/12'])
    expect(rows[3].slice(0, 5)).toEqual(['Abu', 'A', 'no', '3/12', ''])
    expect(rows.every((r) => r.length === rows[0].length)).toBe(true)
  })
})
