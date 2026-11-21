'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { requireRole } from '@/lib/auth'

// T9: per participant and SBL session, "used QALBI without help?" yes / no / not recorded.
export async function saveIndependentUse(form: FormData) {
  const { supabase } = await requireRole('teacher', 'admin')
  const { data: existing } = await supabase.from('independent_use').select('participant_id, sbl')
  const upserts: { participant_id: string; sbl: number; independent: boolean }[] = []
  const cleared: { participant_id: string; sbl: number }[] = []
  for (const id of form.getAll('participant').map(String)) {
    for (const sbl of [1, 2, 3]) {
      const value = form.get(`sbl${sbl}_${id}`)
      if (value === 'yes' || value === 'no') upserts.push({ participant_id: id, sbl, independent: value === 'yes' })
      else if (existing?.some((r) => r.participant_id === id && r.sbl === sbl)) cleared.push({ participant_id: id, sbl })
    }
  }
  if (upserts.length) {
    const { error } = await supabase.from('independent_use').upsert(upserts)
    if (error) throw new Error(error.message)
  }
  for (const r of cleared) await supabase.from('independent_use').delete().eq('participant_id', r.participant_id).eq('sbl', r.sbl)
  revalidatePath('/teacher/independent')
  redirect('/teacher/independent?saved=1')
}
