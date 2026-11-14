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
      <div className="stack-sm no-print">
        <h1>Participants</h1>
        <p className="muted">Record consent, then print the QR card. Participants scan it once and stay logged in.</p>
      </div>
      <Participants rows={data ?? []} />
    </>
  )
}
