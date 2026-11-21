'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { requireRole } from '@/lib/auth'

export async function saveSettings(form: FormData) {
  const { supabase } = await requireRole('admin')
  const rows = ['daily_target_ms', 'daily_target_en'].map((key) => ({ key, value: String(form.get(key) ?? '').trim() }))
  if (rows.some((r) => !r.value)) throw new Error('Write the target in both BM and EN')
  const { error } = await supabase.from('settings').upsert(rows)
  if (error) throw new Error(error.message)
  revalidatePath('/admin/settings')
  redirect('/admin/settings?saved=1')
}
