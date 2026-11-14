import { notFound } from 'next/navigation'
import { requireRole } from '@/lib/auth'
import { checkpointRequirements, type Level, RECORDING_RULE } from '@/lib/progression'
import { reviewSubmission } from './actions'

export default async function Review({ params }: PageProps<'/teacher/review/[id]'>) {
  const { id } = await params
  const { supabase } = await requireRole('teacher', 'admin')
  const { data: sub } = await supabase
    .from('submissions')
    .select('id, participant_id, topic_id, audio_path, status, created_at, profiles(name, level), topics(title_en, level)')
    .eq('id', id)
    .maybeSingle()
  if (!sub) notFound()
  const participant = sub.profiles as unknown as { name: string; level: Level }
  const topic = sub.topics as unknown as { title_en: string; level: Level }

  const [signed, criteria, levelTopics, submitted, hearings] = await Promise.all([
    sub.audio_path ? supabase.storage.from('recordings').createSignedUrl(sub.audio_path, 60 * 30) : null,
    supabase.from('rubric_criteria').select('id, name_en, max_score').eq('active', true).order('position'),
    supabase.from('topics').select('id').eq('level', participant.level),
    supabase.from('submissions').select('topic_id').eq('participant_id', sub.participant_id),
    supabase.from('assessments').select('id').eq('participant_id', sub.participant_id).in('source', ['live', 'paper']).eq('checkpoint', participant.level),
  ])

  // T4: checkpoint checklist for the participant's current level
  const checklist = checkpointRequirements({
    levelTopicIds: (levelTopics.data ?? []).map((t) => String(t.id)),
    submittedTopicIds: (submitted.data ?? []).map((s) => String(s.topic_id)),
    hasLiveHearing: (hearings.data?.length ?? 0) > 0,
    rule: RECORDING_RULE,
  })
  const canBeCheckpoint = topic.level === participant.level && participant.level !== 'graduated'

  return (
    <>
      <h1>Review: {participant.name}</h1>
      <p>
        {topic.title_en} · topic level <strong>{topic.level}</strong> · participant level <strong>{participant.level}</strong>
        {sub.status === 'reviewed' && ' · already reviewed'}
      </p>
      {signed?.data ? <audio controls src={signed.data.signedUrl} /> : <p className="error">Audio not available.</p>}

      <form action={reviewSubmission} className="stack">
        <input type="hidden" name="submission_id" value={sub.id} />
        <fieldset className="stack">
          <legend>Rubric</legend>
          {criteria.data?.map((c) => (
            <label key={c.id}>
              {c.name_en}
              <select name={`score_${c.id}`} required defaultValue="">
                <option value="" disabled>
                  Score
                </option>
                {Array.from({ length: c.max_score }, (_, i) => (
                  <option key={i + 1}>{i + 1}</option>
                ))}
              </select>
            </label>
          ))}
        </fieldset>
        <label className="check">
          <input type="checkbox" name="needed_help" /> Needed extra guidance
        </label>
        <fieldset className="stack">
          <legend>Decision</legend>
          <label className="check">
            <input type="radio" name="decision" value="proficient" required /> Proficient
          </label>
          <label className="check">
            <input type="radio" name="decision" value="further_practice" /> Further practice
          </label>
          <label className="check">
            <input type="radio" name="decision" value="individual_guidance" /> Individual guidance
          </label>
        </fieldset>
        {canBeCheckpoint && (
          <fieldset className="stack">
            <legend>Checkpoint ({participant.level})</legend>
            <p>
              Recording: {checklist.recording ? '✓' : '✗'} · Live hearing: {checklist.liveHearing ? '✓' : '✗ not logged yet'}
            </p>
            <label className="check">
              <input type="checkbox" name="checkpoint" /> This is the {participant.level} checkpoint decision (Proficient
              unlocks the next level)
            </label>
          </fieldset>
        )}
        <label>
          Feedback for the participant
          <textarea name="feedback" rows={4} />
        </label>
        <button>Save review</button>
      </form>
    </>
  )
}
