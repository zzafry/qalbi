import { ACTIVITIES, type Activity, type Decision, type Level, LEVELS } from './progress'

// KPI numbers for SPEC "Success Criteria" (proposal §3.2). Pure, so it's unit tested on a fixture.

type Score = { score: number; max: number }

export type ReportChild = {
  name: string
  group: string | null
  present: boolean | null
  pre: Score | null
  post: Score | null
  activities: Activity[] // completed only
  decisions: { level: Level; decision: Decision; neededHelp: boolean }[]
  feedback: Record<string, number> | null
}

// "Completed the programme": all 4 sensory activities plus group recitation (§3.2 Completion).
export const COMPLETION_ACTIVITIES: Activity[] = ['hearing', 'sight', 'touch', 'smell', 'group_recitation']
export const COMPLETION_TARGET = 25
export const PROFICIENT_TARGET = 0.7

const percent = (s: Score) => s.score / s.max
const average = (values: number[]) => (values.length ? values.reduce((a, b) => a + b, 0) / values.length : null)

export function buildReport(children: ReportChild[]) {
  const attended = children.filter((c) => c.present === true)
  // Only children with both scores, so before and after compare the same group.
  const both = children.filter((c) => c.pre && c.post) as (ReportChild & { pre: Score; post: Score })[]
  const withFeedback = children.filter((c) => c.feedback)
  const questions = [...new Set(withFeedback.flatMap((c) => Object.keys(c.feedback ?? {})))]
  return {
    registered: children.length,
    attended: attended.length,
    completed: children.filter((c) => COMPLETION_ACTIVITIES.every((a) => c.activities.includes(a))).length,
    activities: ACTIVITIES.map((activity) => ({
      activity,
      count: children.filter((c) => c.activities.includes(activity)).length,
    })),
    assessments: {
      pre: children.filter((c) => c.pre).length,
      post: children.filter((c) => c.post).length,
      both: both.length,
      averagePre: average(both.map((c) => percent(c.pre))),
      averagePost: average(both.map((c) => percent(c.post))),
      improved: both.filter((c) => percent(c.post) > percent(c.pre)).length,
    },
    // §3.2 Progress: Proficient without needing extra guidance, out of the children with a decision at that level.
    levels: LEVELS.map((level) => {
      const decided = children.flatMap((c) => c.decisions.filter((d) => d.level === level))
      const unaided = decided.filter((d) => d.decision === 'proficient' && !d.neededHelp).length
      return { level, decided: decided.length, unaided, share: decided.length ? unaided / decided.length : null }
    }),
    feedback: {
      given: withFeedback.length,
      averages: questions.map((question) => ({
        question,
        average: average(withFeedback.map((c) => c.feedback?.[question]).filter((v) => typeof v === 'number')),
      })),
    },
  }
}

export type Report = ReturnType<typeof buildReport>

// One row per child for the committee's spreadsheet.
export function reportRows(children: ReportChild[]) {
  const score = (s: Score | null) => (s ? `${s.score}/${s.max}` : '')
  const header = [
    'Name',
    'Group',
    'Present',
    'Pre',
    'Post',
    ...ACTIVITIES,
    ...LEVELS.flatMap((l) => [`${l} decision`, `${l} needed help`]),
    'Feedback given',
  ]
  const rows = children.map((c) => [
    c.name,
    c.group ?? '',
    c.present === null ? '' : c.present ? 'yes' : 'no',
    score(c.pre),
    score(c.post),
    ...ACTIVITIES.map((a) => (c.activities.includes(a) ? 'yes' : '')),
    ...LEVELS.flatMap((l) => {
      const d = c.decisions.find((x) => x.level === l)
      return d ? [d.decision, d.neededHelp ? 'yes' : 'no'] : ['', '']
    }),
    c.feedback ? 'yes' : '',
  ])
  return [header, ...rows]
}
