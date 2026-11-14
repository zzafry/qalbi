import { requireRole } from '@/lib/auth'
import { Participants } from './Participants'

export default async function ParticipantsPage() {
  const { supabase } = await requireRole('admin')
  const { data } = await supabase
    .from('profiles')
    .select('id, name, level, consent_at, consent_witness')
    .eq('role', 'participant')
    .order('name')
  return (
    <>
      <h1 className="no-print">Participants</h1>
      <Participants rows={data ?? []} />
    </>
  )
}
