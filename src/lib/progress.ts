import type { Strings } from './strings'

export type Level = 'basic' | 'intermediate' | 'advanced'
export type Activity = 'qalbi_intro' | 'hearing' | 'sight' | 'touch' | 'smell' | 'group_recitation'

export const LEVELS: Level[] = ['basic', 'intermediate', 'advanced']
export const ACTIVITIES: Activity[] = ['qalbi_intro', 'hearing', 'sight', 'touch', 'smell', 'group_recitation']

export type Decision = 'proficient' | 'further_practice' | 'individual_guidance'
export const DECISIONS: Decision[] = ['proficient', 'further_practice', 'individual_guidance']

// The string keys that name each level, activity and decision on screen.
export const LEVEL_LABELS = {
  basic: 'levelBasic',
  intermediate: 'levelIntermediate',
  advanced: 'levelAdvanced',
} as const satisfies Record<Level, keyof Strings>

export const ACTIVITY_LABELS = {
  qalbi_intro: 'activityQalbiIntro',
  hearing: 'activityHearing',
  sight: 'activitySight',
  touch: 'activityTouch',
  smell: 'activitySmell',
  group_recitation: 'activityRecitation',
} as const satisfies Record<Activity, keyof Strings>

export const DECISION_LABELS = {
  proficient: 'decisionProficient',
  further_practice: 'decisionFurtherPractice',
  individual_guidance: 'decisionIndividualGuidance',
} as const satisfies Record<Decision, keyof Strings>

// What a facilitator has recorded for one child so far.
export type ChildProgress = {
  present: boolean | null
  assessments: ('pre' | 'post')[]
  completedActivities: Activity[]
  decisionLevels: Level[]
  hasFeedback: boolean
}

type StringKey = keyof Strings

export type Stage = 'start' | 'activities' | 'end'

// The day's steps in order (SPEC T1), grouped into the start, the activities and the end of the day. `section` is the
// anchor on the child page.
const STEPS: { label: StringKey; section: string; stage: Stage; done: (p: ChildProgress) => boolean }[] = [
  { label: 'stepPresent', section: 'attendance', stage: 'start', done: (p) => p.present === true },
  { label: 'stepPre', section: 'pre', stage: 'start', done: (p) => p.assessments.includes('pre') },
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
    stage: (activity === 'qalbi_intro' ? 'start' : 'activities') as Stage,
    done: (p: ChildProgress) => p.completedActivities.includes(activity),
  })),
  { label: 'stepPost', section: 'post', stage: 'end', done: (p) => p.assessments.includes('post') },
  {
    label: 'stepDecisions',
    section: 'decisions',
    stage: 'end',
    done: (p) => LEVELS.every((l) => p.decisionLevels.includes(l)),
  },
  { label: 'stepFeedback', section: 'feedback', stage: 'end', done: (p) => p.hasFeedback },
]

export function childSteps(progress: ChildProgress) {
  return STEPS.map(({ label, section, stage, done }) => ({ label, section, stage, done: done(progress) }))
}
