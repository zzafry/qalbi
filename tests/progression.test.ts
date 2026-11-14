import { describe, expect, it } from 'vitest'
import { checkpointRequirements, isUnlocked, levelAfterCheckpoint } from '@/lib/progression'

describe('levelAfterCheckpoint', () => {
  it('advances Basic to Intermediate when Proficient', () => {
    expect(levelAfterCheckpoint('basic', 'proficient')).toBe('intermediate')
  })

  it('advances Advanced to Graduated when Proficient', () => {
    expect(levelAfterCheckpoint('advanced', 'proficient')).toBe('graduated')
  })

  it('keeps the level on Further practice', () => {
    expect(levelAfterCheckpoint('intermediate', 'further_practice')).toBe('intermediate')
  })

  it('keeps the level on Individual guidance', () => {
    expect(levelAfterCheckpoint('basic', 'individual_guidance')).toBe('basic')
  })

  it('stays Graduated', () => {
    expect(levelAfterCheckpoint('graduated', 'proficient')).toBe('graduated')
  })
})

describe('checkpointRequirements', () => {
  const levelTopicIds = ['t1', 't2', 't3']

  it('per_level: one recording at the level satisfies the recording requirement', () => {
    const r = checkpointRequirements({ levelTopicIds, submittedTopicIds: ['t2'], hasLiveHearing: false, rule: 'per_level' })
    expect(r).toEqual({ recording: true, liveHearing: false, complete: false })
  })

  it('per_topic: needs a recording for every topic in the level', () => {
    const r = checkpointRequirements({ levelTopicIds, submittedTopicIds: ['t1', 't2', 't2'], hasLiveHearing: true, rule: 'per_topic' })
    expect(r.recording).toBe(false)
  })

  it('per_topic: complete when every topic has a recording and the live hearing is done', () => {
    const r = checkpointRequirements({ levelTopicIds, submittedTopicIds: ['t3', 't1', 't2'], hasLiveHearing: true, rule: 'per_topic' })
    expect(r).toEqual({ recording: true, liveHearing: true, complete: true })
  })

  it('ignores recordings from other levels', () => {
    const r = checkpointRequirements({ levelTopicIds, submittedTopicIds: ['t9'], hasLiveHearing: true, rule: 'per_level' })
    expect(r.recording).toBe(false)
  })
})

describe('isUnlocked', () => {
  it('opens topics at or below the participant level', () => {
    expect(isUnlocked('basic', 'basic')).toBe(true)
    expect(isUnlocked('intermediate', 'basic')).toBe(false)
    expect(isUnlocked('advanced', 'graduated')).toBe(true)
  })
})
