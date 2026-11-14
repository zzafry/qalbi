'use server'

import { revalidatePath } from 'next/cache'
import { requireRole } from '@/lib/auth'

// A2: saving changed content clears its approval (database trigger), so a teacher must re-approve.
const done = () => revalidatePath('/admin/content')
const text = (form: FormData, key: string) => String(form.get(key) ?? '').trim()

export async function saveTopic(form: FormData) {
  const { supabase } = await requireRole('admin')
  const { error } = await supabase
    .from('topics')
    .update({ notes_ms: text(form, 'notes_ms'), notes_en: text(form, 'notes_en') })
    .eq('id', Number(form.get('id')))
  if (error) throw new Error(error.message)
  done()
}

export async function addAudio(form: FormData) {
  const { supabase } = await requireRole('admin')
  const url = text(form, 'url')
  if (!url.startsWith('https://')) throw new Error('Audio link must start with https://')
  const { error } = await supabase.from('model_audio').insert({ topic_id: Number(form.get('topic_id')), surah: text(form, 'surah'), url })
  if (error) throw new Error(error.message)
  done()
}

export async function addExercise(form: FormData) {
  const { supabase } = await requireRole('admin')
  const body_ms = text(form, 'body_ms')
  const body_en = text(form, 'body_en')
  if (!body_ms || !body_en) throw new Error('Write the exercise in both BM and EN')
  const { error } = await supabase.from('exercises').insert({ topic_id: Number(form.get('topic_id')), body_ms, body_en })
  if (error) throw new Error(error.message)
  done()
}

export async function deleteItem(form: FormData) {
  const { supabase } = await requireRole('admin')
  const table = String(form.get('table'))
  if (table !== 'model_audio' && table !== 'exercises') throw new Error('Unknown content type')
  const { error } = await supabase.from(table).delete().eq('id', Number(form.get('id')))
  if (error) throw new Error(error.message)
  done()
}
