import type { SupabaseClient } from '@supabase/supabase-js'
import { checkpointRequirements, type Level, RECORDING_RULE } from '@/lib/progression'

export type Checklist = ReturnType<typeof checkpointRequirements>

// T4: recording + live hearing status for each participant's current level.
export async function getChecklists(supabase: SupabaseClient, participants: { id: string; level: Level }[]) {
  const ids = participants.map((p) => p.id)
  const [topics, submissions, hearings] = await Promise.all([
    supabase.from('topics').select('id, level'),
    supabase.from('submissions').select('participant_id, topic_id').in('participant_id', ids),
    supabase.from('assessments').select('participant_id, checkpoint').in('participant_id', ids).in('source', ['live', 'paper']),
  ])
  return new Map(
    participants.map((p) => [
      p.id,
      checkpointRequirements({
        levelTopicIds: (topics.data ?? []).filter((t) => t.level === p.level).map((t) => String(t.id)),
        submittedTopicIds: (submissions.data ?? []).filter((s) => s.participant_id === p.id).map((s) => String(s.topic_id)),
        hasLiveHearing: (hearings.data ?? []).some((h) => h.participant_id === p.id && h.checkpoint === p.level),
        rule: RECORDING_RULE,
      }),
    ]),
  )
}
