'use server'

import { revalidatePath } from 'next/cache'
import { requireRole } from '@/lib/auth'

// A5: assessments store a snapshot of the criteria, so edits here never change saved results.
function fields(form: FormData) {
  const name_ms = String(form.get('name_ms') ?? '').trim()
  const name_en = String(form.get('name_en') ?? '').trim()
  const max_score = Number(form.get('max_score'))
  if (!name_ms || !name_en || !Number.isInteger(max_score) || max_score < 1 || max_score > 10) {
    throw new Error('Give both names and a maximum score from 1 to 10')
  }
  return { name_ms, name_en, max_score, position: Number(form.get('position')) || 0, active: form.get('active') === 'on' }
}

export async function saveCriterion(form: FormData) {
  const { supabase } = await requireRole('admin')
  const { error } = await supabase.from('rubric_criteria').update(fields(form)).eq('id', Number(form.get('id')))
  if (error) throw new Error(error.message)
  revalidatePath('/admin/rubric')
}

export async function addCriterion(form: FormData) {
  const { supabase } = await requireRole('admin')
  const { error } = await supabase.from('rubric_criteria').insert(fields(form))
  if (error) throw new Error(error.message)
  revalidatePath('/admin/rubric')
}
