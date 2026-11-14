'use server'

import { redirect } from 'next/navigation'
import { requireRole } from '@/lib/auth'
import { type Decision, type Level, levelAfterCheckpoint } from '@/lib/progression'

const DECISIONS: Decision[] = ['proficient', 'further_practice', 'individual_guidance']

// T2/T3: save the assessment; a Proficient checkpoint decision moves the participant up a level.
export async function reviewSubmission(form: FormData) {
  const { supabase } = await requireRole('teacher', 'admin')
  const decision = String(form.get('decision')) as Decision
  if (!DECISIONS.includes(decision)) throw new Error('Choose a decision')

  const { data: sub } = await supabase
    .from('submissions')
    .select('id, participant_id, topic_id, topics(level), profiles(level)')
    .eq('id', String(form.get('submission_id')))
    .single()
  if (!sub) throw new Error('Submission not found')
  const participantLevel = (sub.profiles as unknown as { level: Level }).level
  const topicLevel = (sub.topics as unknown as { level: Level }).level
  const isCheckpoint = form.get('checkpoint') === 'on' && topicLevel === participantLevel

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

  const { error } = await supabase.from('assessments').insert({
    participant_id: sub.participant_id,
    topic_id: sub.topic_id,
    submission_id: sub.id,
    source: 'submission',
    rubric,
    needed_help: form.get('needed_help') === 'on',
    decision,
    feedback: String(form.get('feedback') ?? '').trim() || null,
    checkpoint: isCheckpoint ? participantLevel : null,
  })
  if (error) throw new Error(error.message)

  if (isCheckpoint) {
    const next = levelAfterCheckpoint(participantLevel, decision)
    if (next !== participantLevel) {
      const { error: levelError } = await supabase.from('profiles').update({ level: next }).eq('id', sub.participant_id)
      if (levelError) throw new Error(levelError.message)
    }
  }

  // Marked reviewed last, so a failure above leaves it in the queue.
  await supabase.from('submissions').update({ status: 'reviewed' }).eq('id', sub.id)
  redirect('/teacher/queue')
}
