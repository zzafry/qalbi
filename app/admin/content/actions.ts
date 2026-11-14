'use server'

import { revalidatePath } from 'next/cache'
import { requireRole } from '@/lib/auth'

// A2: saving changed content clears its approval (database trigger), so a teacher must re-approve.
export async function saveTopic(form: FormData) {
  const { supabase } = await requireRole('admin')
  const { error } = await supabase
    .from('topics')
    .update({ notes_ms: String(form.get('notes_ms') ?? ''), notes_en: String(form.get('notes_en') ?? '') })
    .eq('id', Number(form.get('id')))
  if (error) throw new Error(error.message)
  revalidatePath('/admin/content')
}

export async function addAudio(form: FormData) {
  const { supabase } = await requireRole('admin')
  const url = String(form.get('url') ?? '').trim()
  if (!url.startsWith('https://')) throw new Error('Audio link must start with https://')
  const { error } = await supabase.from('model_audio').insert({
    topic_id: Number(form.get('topic_id')),
    surah: String(form.get('surah') ?? '').trim(),
    url,
  })
  if (error) throw new Error(error.message)
  revalidatePath('/admin/content')
}

export async function deleteAudio(form: FormData) {
  const { supabase } = await requireRole('admin')
  const { error } = await supabase.from('model_audio').delete().eq('id', Number(form.get('id')))
  if (error) throw new Error(error.message)
  revalidatePath('/admin/content')
}
