import { describe, expect, it } from 'vitest'
import { type ChildProgress, childSteps } from './progress'

const nothing: ChildProgress = {
  present: null,
  assessments: [],
  completedActivities: [],
  decisionLevels: [],
  hasFeedback: false,
}

const doneLabels = (p: ChildProgress) =>
  childSteps(p)
    .filter((s) => s.done)
    .map((s) => s.label)

describe('childSteps', () => {
  it('lists the 11 steps of the day in order, none done at first', () => {
    expect(childSteps(nothing).map((s) => s.label)).toEqual([
      'stepPresent',
      'stepPre',
      'stepIntro',
      'stepHearing',
      'stepSight',
      'stepTouch',
      'stepSmell',
      'stepRecitation',
      'stepPost',
      'stepDecisions',
      'stepFeedback',
    ])
    expect(doneLabels(nothing)).toEqual([])
  })

  it('counts an absent child as not present', () => {
    expect(doneLabels({ ...nothing, present: false })).toEqual([])
    expect(doneLabels({ ...nothing, present: true })).toEqual(['stepPresent'])
  })

  it('marks decisions done only when all three levels have one', () => {
    expect(doneLabels({ ...nothing, decisionLevels: ['basic', 'intermediate'] })).toEqual([])
    expect(doneLabels({ ...nothing, decisionLevels: ['advanced', 'basic', 'intermediate'] })).toEqual(['stepDecisions'])
  })

  it('marks each activity and assessment separately', () => {
    const p = { ...nothing, assessments: ['post' as const], completedActivities: ['smell' as const], hasFeedback: true }
    expect(doneLabels(p)).toEqual(['stepSmell', 'stepPost', 'stepFeedback'])
  })
})
