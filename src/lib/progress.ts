import type { Strings } from './strings'

export type Level = 'basic' | 'intermediate' | 'advanced'
export type Activity = 'qalbi_intro' | 'hearing' | 'sight' | 'touch' | 'smell' | 'group_recitation'

export const LEVELS: Level[] = ['basic', 'intermediate', 'advanced']
export const ACTIVITIES: Activity[] = ['qalbi_intro', 'hearing', 'sight', 'touch', 'smell', 'group_recitation']

// What a facilitator has recorded for one child so far.
export type ChildProgress = {
  present: boolean | null
  assessments: ('pre' | 'post')[]
  completedActivities: Activity[]
  decisionLevels: Level[]
  hasFeedback: boolean
}

type StringKey = keyof Strings

// The day's steps in order (SPEC T1). `section` is the anchor on the child page.
const STEPS: { label: StringKey; section: string; done: (p: ChildProgress) => boolean }[] = [
  { label: 'stepPresent', section: 'attendance', done: (p) => p.present === true },
  { label: 'stepPre', section: 'pre', done: (p) => p.assessments.includes('pre') },
  ...(
    [
      ['stepIntro', 'qalbi_intro'],
      ['stepHearing', 'hearing'],
      ['stepSight', 'sight'],
      ['stepTouch', 'touch'],
      ['stepSmell', 'smell'],
      ['stepRecitation', 'group_recitation'],
    ] as const
  ).map(([label, activity]) => ({
    label,
    section: 'activities',
    done: (p: ChildProgress) => p.completedActivities.includes(activity),
  })),
  { label: 'stepPost', section: 'post', done: (p) => p.assessments.includes('post') },
  { label: 'stepDecisions', section: 'decisions', done: (p) => LEVELS.every((l) => p.decisionLevels.includes(l)) },
  { label: 'stepFeedback', section: 'feedback', done: (p) => p.hasFeedback },
]

export function childSteps(progress: ChildProgress) {
  return STEPS.map(({ label, section, done }) => ({ label, section, done: done(progress) }))
}
