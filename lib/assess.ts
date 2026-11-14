import 'server-only'
import type { SupabaseClient } from '@supabase/supabase-js'
import { type Decision, type Level, levelAfterCheckpoint } from '@/lib/progression'

const DECISIONS: Decision[] = ['proficient', 'further_practice', 'individual_guidance']
export const SOURCES = ['submission', 'live', 'paper', 'baseline'] as const
export type Source = (typeof SOURCES)[number]

// Shared by recording review, live/paper hearings and Day 1 baseline (T2, T3, T5, T6).
// Reads the form fields rendered by <AssessmentFields>. A Proficient checkpoint decision moves the level up.
export async function saveAssessment(
  supabase: SupabaseClient,
  form: FormData,
  input: { participantId: string; source: Source; topicId?: number | null; submissionId?: string; session?: string | null },
) {
  const { data: participant } = await supabase
    .from('profiles')
    .select('id, level, role')
    .eq('id', input.participantId)
    .single()
  if (!participant || participant.role !== 'participant') throw new Error('Participant not found')
  const level = participant.level as Level

  const rawDecision = String(form.get('decision') ?? '')
  const decision = rawDecision ? (rawDecision as Decision) : null
  if (decision && !DECISIONS.includes(decision)) throw new Error('Unknown decision')
  if (!decision && input.source !== 'baseline') throw new Error('Choose a decision')

  const { data: criteria } = await supabase
    .from('rubric_criteria')
    .select('id, name_ms, name_en, max_score')
    .eq('active', true)
    .order('position')
  const rubric = (criteria ?? []).map((c) => {
    const score = Number(form.get(`score_${c.id}`))
    if (!Number.isInteger(score) || score < 1 || score > c.max_score) throw new Error(`Score missing for ${c.name_en}`)
    return { ...c, score }
  })

  // A recording only counts as the checkpoint when its topic is at the participant's current level
  let topicAtLevel = true
  if (input.topicId) {
    const { data: topic } = await supabase.from('topics').select('level').eq('id', input.topicId).single()
    topicAtLevel = topic?.level === level
  }
  const isCheckpoint = form.get('checkpoint') === 'on' && decision !== null && level !== 'graduated' && topicAtLevel
  const { error } = await supabase.from('assessments').insert({
    participant_id: participant.id,
    topic_id: input.topicId ?? null,
    submission_id: input.submissionId ?? null,
    source: input.source,
    session: input.session ?? null,
    rubric,
    needed_help: form.get('needed_help') === 'on',
    decision,
    feedback: String(form.get('feedback') ?? '').trim() || null,
    // live/paper hearings always count toward the current level's checklist, even without a level-up
    checkpoint: isCheckpoint || input.source === 'live' || input.source === 'paper' ? level : null,
  })
  if (error) throw new Error(error.message)

  if (isCheckpoint && decision) {
    const next = levelAfterCheckpoint(level, decision)
    if (next !== level) {
      const { error: levelError } = await supabase.from('profiles').update({ level: next }).eq('id', participant.id)
      if (levelError) throw new Error(levelError.message)
    }
  }
}
