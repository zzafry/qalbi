import type { SupabaseClient } from '@supabase/supabase-js'
import type { Decision } from '@/lib/progression'

// P7: topics whose most recent teacher decision is "further practice" (RLS limits rows to the participant).
export async function furtherPracticeTopicIds(supabase: SupabaseClient) {
  const { data } = await supabase
    .from('assessments')
    .select('topic_id, decision, created_at')
    .not('topic_id', 'is', null)
    .not('decision', 'is', null)
    .order('created_at', { ascending: false })
  const latest = new Map<number, Decision>()
  for (const a of data ?? []) if (!latest.has(a.topic_id)) latest.set(a.topic_id, a.decision)
  return [...latest].filter(([, d]) => d === 'further_practice').map(([id]) => id)
}

// Malaysia has no DST, so a fixed +8h offset gives the local calendar date.
export const myDate = (d = new Date()) => new Date(d.getTime() + 8 * 3600_000).toISOString().slice(0, 10)
export const myDaysAgo = (days: number) => myDate(new Date(Date.now() - days * 86_400_000))
