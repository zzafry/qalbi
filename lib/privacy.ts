import type { SupabaseClient } from '@supabase/supabase-js'

// SPEC Decision 6: audio is deleted on 1 Mar 2027 (30 days after the 1-month follow-up). Text records stay.
export const RETENTION_DATE = '2027-03-01'
export const retentionPassed = (today: string) => today >= RETENTION_DATE

// Removes every file in a participant's folder (including orphans from failed sends) and clears audio_path.
export async function deleteRecordings(supabase: SupabaseClient, participantId: string) {
  let removed = 0
  for (;;) {
    const { data: files, error } = await supabase.storage.from('recordings').list(participantId, { limit: 100 })
    if (error) throw new Error(error.message)
    if (!files?.length) break
    const { error: removeError } = await supabase.storage.from('recordings').remove(files.map((f) => `${participantId}/${f.name}`))
    if (removeError) throw new Error(removeError.message)
    removed += files.length
  }
  const { error } = await supabase.from('submissions').update({ audio_path: null }).eq('participant_id', participantId)
  if (error) throw new Error(error.message)
  return removed
}
