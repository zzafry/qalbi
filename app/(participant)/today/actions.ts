'use server'

import { revalidatePath } from 'next/cache'
import { requireRole } from '@/lib/auth'
import { myDate } from '@/lib/participant'

// P5: each tap logs one practice session for today; teachers see the ticks on their dashboard.
export async function logPractice() {
  const { supabase } = await requireRole('participant')
  const { error } = await supabase.from('practice_log').insert({ date: myDate() })
  if (error) throw new Error(error.message)
  revalidatePath('/today')
}

export async function undoPractice() {
  const { supabase } = await requireRole('participant')
  const { data } = await supabase
    .from('practice_log')
    .select('id')
    .eq('date', myDate())
    .order('created_at', { ascending: false })
    .limit(1)
  if (data?.[0]) await supabase.from('practice_log').delete().eq('id', data[0].id)
  revalidatePath('/today')
}
