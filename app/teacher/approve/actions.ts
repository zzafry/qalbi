'use server'

import { revalidatePath } from 'next/cache'
import { requireRole } from '@/lib/auth'

const TABLES = ['topics', 'model_audio', 'exercises']

// T10: records who approved and when. Editing the item later clears it (database trigger).
export async function approve(form: FormData) {
  const { supabase, profile } = await requireRole('teacher', 'admin')
  const table = String(form.get('table'))
  if (!TABLES.includes(table)) throw new Error('Unknown content type')
  const { error } = await supabase
    .from(table)
    .update({ approved_by: profile.id, approved_at: new Date().toISOString() })
    .eq('id', Number(form.get('id')))
  if (error) throw new Error(error.message)
  revalidatePath('/teacher/approve')
}
