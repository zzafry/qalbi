// Level-unlock rules (SPEC T3, T4; proposal §5.3). Teachers decide; this only applies the decision.
export type Decision = 'proficient' | 'further_practice' | 'individual_guidance'
export type Level = 'basic' | 'intermediate' | 'advanced' | 'graduated'
export type RecordingRule = 'per_topic' | 'per_level'

// shortcut: assumes one recording per level (§5.3 says "SBL 1 audio"); switch to 'per_topic' if the Bureau of Teachers answers otherwise
export const RECORDING_RULE: RecordingRule = 'per_level'

const NEXT: Record<Level, Level> = {
  basic: 'intermediate',
  intermediate: 'advanced',
  advanced: 'graduated',
  graduated: 'graduated',
}

export const LEVELS: Level[] = ['basic', 'intermediate', 'advanced', 'graduated']

// Display names for staff screens (participants get theirs from lib/strings.ts).
export const LEVEL_LABEL: Record<Level, string> = { basic: 'Basic', intermediate: 'Intermediate', advanced: 'Advanced', graduated: 'Graduated' }

// A topic is open when its level is at or below the participant's level (SPEC P3).
export function isUnlocked(topicLevel: Level, participantLevel: Level): boolean {
  return LEVELS.indexOf(topicLevel) <= LEVELS.indexOf(participantLevel)
}

export function levelAfterCheckpoint(level: Level, decision: Decision): Level {
  return decision === 'proficient' ? NEXT[level] : level
}

export function checkpointRequirements(input: {
  levelTopicIds: string[]
  submittedTopicIds: string[]
  hasLiveHearing: boolean
  rule: RecordingRule
}) {
  const { levelTopicIds, submittedTopicIds, hasLiveHearing, rule } = input
  const recording =
    rule === 'per_topic'
      ? levelTopicIds.every((id) => submittedTopicIds.includes(id))
      : submittedTopicIds.some((id) => levelTopicIds.includes(id))
  return { recording, liveHearing: hasLiveHearing, complete: recording && hasLiveHearing }
}
