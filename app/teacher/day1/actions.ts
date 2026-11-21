'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { requireRole } from '@/lib/auth'
import { SESSIONS } from '@/lib/reports'

// T6: one save for the whole register; every listed participant gets present = ticked or not.
export async function saveAttendance(form: FormData) {
  const { supabase } = await requireRole('teacher', 'admin')
  const session = String(form.get('session'))
  if (!(SESSIONS as readonly string[]).includes(session)) throw new Error('Unknown session')
  const rows = form.getAll('participant').map((id) => ({
    participant_id: String(id),
    session,
    present: form.get(`present_${id}`) === 'on',
  }))
  const { error } = await supabase.from('attendance').upsert(rows)
  if (error) throw new Error(error.message)
  revalidatePath('/teacher/day1')
  redirect(`/teacher/day1?session=${session}&attendance=saved`)
}
