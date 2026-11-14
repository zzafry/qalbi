'use server'

import { revalidatePath } from 'next/cache'
import { requireRole } from '@/lib/auth'
import { SESSIONS } from '@/lib/reports'

// T8: which topics were taught in each session (§3.2 Syllabus evidence).
export async function addLogEntry(form: FormData) {
  const { supabase } = await requireRole('teacher', 'admin')
  const session = String(form.get('session'))
  if (!(SESSIONS as readonly string[]).includes(session)) throw new Error('Unknown session')
  const topic = Number(form.get('topic_id'))
  const { error } = await supabase.from('logbook').insert({
    session,
    topic_id: Number.isInteger(topic) && topic > 0 ? topic : null,
    notes: String(form.get('notes') ?? '').trim(),
  })
  if (error) throw new Error(error.message)
  revalidatePath('/teacher/logbook')
}

export async function deleteLogEntry(form: FormData) {
  const { supabase } = await requireRole('teacher', 'admin')
  await supabase.from('logbook').delete().eq('id', Number(form.get('id')))
  revalidatePath('/teacher/logbook')
}
