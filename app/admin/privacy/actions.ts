'use server'

import { redirect } from 'next/navigation'
import { requireRole } from '@/lib/auth'
import { myDate } from '@/lib/participant'
import { deleteRecordings, retentionPassed } from '@/lib/privacy'

// A4: on request, one participant's audio. Assessments, Passport and feedback stay.
export async function deleteParticipantRecordings(form: FormData) {
  const { supabase } = await requireRole('admin')
  const removed = await deleteRecordings(supabase, String(form.get('participant_id')))
  redirect(`/admin/privacy?deleted=${removed}`)
}

// A4: everyone's audio, only once the retention date has passed, and only with the confirmation ticked.
export async function deleteAllRecordings(form: FormData) {
  const { supabase } = await requireRole('admin')
  if (!retentionPassed(myDate())) throw new Error('The retention period has not ended yet')
  if (form.get('confirm') !== 'on') throw new Error('Tick the confirmation first')
  const { data: participants } = await supabase.from('profiles').select('id').eq('role', 'participant')
  let removed = 0
  for (const p of participants ?? []) removed += await deleteRecordings(supabase, p.id)
  redirect(`/admin/privacy?deleted=${removed}`)
}
