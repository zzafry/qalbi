'use server'

import { revalidatePath } from 'next/cache'
import { requireRole } from '@/lib/auth'
import { cleanNotes } from '@/lib/notes'
import { alafasyUrl, isValidRef, refLabel } from '@/lib/quran'

// A2: saving changed content clears its approval (database trigger), so a teacher must re-approve.
const done = () => revalidatePath('/teacher/content')
const text = (form: FormData, key: string) => String(form.get(key) ?? '').trim()

export async function saveTopic(form: FormData) {
  const { supabase } = await requireRole('teacher', 'admin')
  const { error } = await supabase
    .from('topics')
    .update({ notes_ms: cleanNotes(text(form, 'notes_ms')), notes_en: cleanNotes(text(form, 'notes_en')) })
    .eq('id', Number(form.get('id')))
  if (error) throw new Error(error.message)
  done()
}

export async function addAudio(form: FormData) {
  const { supabase } = await requireRole('teacher', 'admin')
  let surah = text(form, 'surah')
  let url = text(form, 'url')
  if (form.has('surah_no')) {
    // Picked on the wheels: build the Alafasy link here rather than trusting one from the browser.
    const s = Number(form.get('surah_no'))
    const a = text(form, 'ayah_no') ? Number(form.get('ayah_no')) : null
    if (!isValidRef(s, a)) throw new Error('Choose a valid surah and ayah')
    surah = refLabel(s, a)
    url = alafasyUrl(s, a)
  }
  if (!surah) throw new Error('Give the audio a title')
  if (!url.startsWith('https://')) throw new Error('Audio link must start with https://')
  const { error } = await supabase.from('model_audio').insert({ topic_id: Number(form.get('topic_id')), surah, url })
  if (error) throw new Error(error.message)
  done()
}

export async function addExercise(form: FormData) {
  const { supabase } = await requireRole('teacher', 'admin')
  const body_ms = text(form, 'body_ms')
  const body_en = text(form, 'body_en')
  if (!body_ms || !body_en) throw new Error('Write the exercise in both BM and EN')
  const { error } = await supabase.from('exercises').insert({ topic_id: Number(form.get('topic_id')), body_ms, body_en })
  if (error) throw new Error(error.message)
  done()
}

export async function deleteItem(form: FormData) {
  const { supabase } = await requireRole('teacher', 'admin')
  const table = String(form.get('table'))
  if (table !== 'model_audio' && table !== 'exercises') throw new Error('Unknown content type')
  const { error } = await supabase.from(table).delete().eq('id', Number(form.get('id')))
  if (error) throw new Error(error.message)
  done()
}
