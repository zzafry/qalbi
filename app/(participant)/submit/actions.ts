'use server'

import { revalidatePath } from 'next/cache'
import { requireRole } from '@/lib/auth'

export async function agreeToRecording() {
  const { supabase, profile } = await requireRole('participant')
  const { error } = await supabase
    .from('profiles')
    .update({ recording_consent_at: new Date().toISOString() })
    .eq('id', profile.id)
  if (error) throw new Error(error.message)
  revalidatePath('/submit')
}
