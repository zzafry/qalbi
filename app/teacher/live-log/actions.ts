'use server'

import { redirect } from 'next/navigation'
import { saveAssessment, SOURCES, type Source } from '@/lib/assess'
import { requireRole } from '@/lib/auth'
import { SESSIONS } from '@/lib/reports'

// T5 live and paper hearings, T6 Day 1 baseline.
export async function saveHearing(form: FormData) {
  const { supabase } = await requireRole('teacher', 'admin')
  const source = String(form.get('source')) as Source
  const session = String(form.get('session'))
  if (!SOURCES.includes(source) || source === 'submission') throw new Error('Unknown source')
  if (!(SESSIONS as readonly string[]).includes(session)) throw new Error('Unknown session')
  const topic = Number(form.get('topic_id'))
  await saveAssessment(supabase, form, {
    participantId: String(form.get('participant_id')),
    source,
    session,
    topicId: Number.isInteger(topic) && topic > 0 ? topic : null,
  })
  redirect(source === 'baseline' ? '/teacher/day1?saved=1' : `/teacher/live-log?saved=1&session=${session}`)
}
