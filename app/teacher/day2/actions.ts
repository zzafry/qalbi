'use server'

import { revalidatePath } from 'next/cache'
import { requireRole } from '@/lib/auth'

// T7: improvement areas and the 1-month follow-up date; the participant sees both in their Passport.
export async function saveFollowup(form: FormData) {
  const { supabase, profile } = await requireRole('teacher', 'admin')
  const date = String(form.get('follow_up_date') ?? '')
  const { error } = await supabase.from('followups').upsert({
    participant_id: String(form.get('participant_id')),
    improvement_areas: String(form.get('improvement_areas') ?? '').trim(),
    follow_up_date: /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : null,
    teacher_id: profile.id,
  })
  if (error) throw new Error(error.message)
  revalidatePath('/teacher/day2')
}
