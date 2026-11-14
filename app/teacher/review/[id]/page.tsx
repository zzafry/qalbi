import { ChevronLeft } from 'lucide-react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { AssessmentFields } from '@/components/AssessmentFields'
import { requireRole } from '@/lib/auth'
import { getChecklists } from '@/lib/checkpoint'
import type { Level } from '@/lib/progression'
import { reviewSubmission } from './actions'

export default async function Review({ params }: PageProps<'/teacher/review/[id]'>) {
  const { id } = await params
  const { supabase } = await requireRole('teacher', 'admin')
  const { data: sub } = await supabase
    .from('submissions')
    .select('id, participant_id, audio_path, status, created_at, profiles(name, level), topics(title_en, level)')
    .eq('id', id)
    .maybeSingle()
  if (!sub) notFound()
  const participant = sub.profiles as unknown as { name: string; level: Level }
  const topic = sub.topics as unknown as { title_en: string; level: Level }

  const [signed, criteria, checklists] = await Promise.all([
    sub.audio_path ? supabase.storage.from('recordings').createSignedUrl(sub.audio_path, 60 * 30) : null,
    supabase.from('rubric_criteria').select('id, name_en, name_ms, max_score').eq('active', true).order('position'),
    getChecklists(supabase, [{ id: sub.participant_id, level: participant.level }]),
  ])

  return (
    <>
      <Link href="/teacher/queue" className="back">
        <ChevronLeft aria-hidden /> Recordings
      </Link>
      <div className="stack-sm">
        <h1>{participant.name}</h1>
        <div className="row">
          <span className="badge">{topic.title_en}</span>
          <span className="badge grey">topic: {topic.level}</span>
          <span className="badge gold">participant: {participant.level}</span>
          {sub.status === 'reviewed' && <span className="badge grey">already reviewed</span>}
        </div>
        <p className="muted small">Sent {new Date(sub.created_at).toLocaleString('en-MY')}</p>
      </div>
      <div className="card">
        {signed?.data ? <audio controls src={signed.data.signedUrl} /> : <p className="error">Audio not available (deleted or missing).</p>}
      </div>
      <form action={reviewSubmission} className="stack">
        <input type="hidden" name="submission_id" value={sub.id} />
        <AssessmentFields
          criteria={criteria.data ?? []}
          level={participant.level}
          checklist={checklists.get(sub.participant_id)}
          allowCheckpoint={topic.level === participant.level}
        />
        <button className="big">Save review</button>
      </form>
    </>
  )
}
