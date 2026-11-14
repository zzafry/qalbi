'use server'

import { revalidatePath } from 'next/cache'
import { requireRole } from '@/lib/auth'

const ANSWERS = ['agree', 'neutral', 'disagree']

// §3.2: programme feedback form, offered after the final assessment.
export async function submitFeedback(_: string | null, form: FormData) {
  const { supabase, profile } = await requireRole('participant')
  if (profile.level !== 'graduated') return 'locked'
  const answers = Object.fromEntries(['q1', 'q2', 'q3'].map((q) => [q, String(form.get(q) ?? '')]))
  if (!Object.values(answers).every((a) => ANSWERS.includes(a))) return 'incomplete'
  const comments = String(form.get('comments') ?? '').trim().slice(0, 2000)
  const { error } = await supabase.from('feedback_forms').insert({ answers: { ...answers, comments } })
  if (error && error.code !== '23505') throw new Error(error.message) // 23505: already submitted
  revalidatePath('/passport')
  revalidatePath('/feedback')
  return 'sent'
}
