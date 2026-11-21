'use server'

import { redirect } from 'next/navigation'
import { saveAssessment } from '@/lib/assess'
import { requireRole } from '@/lib/auth'

// T2/T3: assess a recording, then take it off the queue.
export async function reviewSubmission(form: FormData) {
  const { supabase } = await requireRole('teacher', 'admin')
  const { data: sub } = await supabase
    .from('submissions')
    .select('id, participant_id, topic_id')
    .eq('id', String(form.get('submission_id')))
    .single()
  if (!sub) throw new Error('Submission not found')
  await saveAssessment(supabase, form, { participantId: sub.participant_id, source: 'submission', topicId: sub.topic_id, submissionId: sub.id })
  // Marked reviewed last, so a failure above leaves it in the queue.
  await supabase.from('submissions').update({ status: 'reviewed' }).eq('id', sub.id)
  if (form.get('next')) {
    const { data: next } = await supabase.from('submissions').select('id').eq('status', 'submitted').order('created_at').limit(1).maybeSingle()
    if (next) redirect(`/teacher/review/${next.id}`)
  }
  redirect('/teacher/queue')
}
