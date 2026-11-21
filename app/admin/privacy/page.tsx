import { CircleCheck, ShieldCheck } from 'lucide-react'
import { requireRole } from '@/lib/auth'
import { myDate } from '@/lib/participant'
import { RETENTION_DATE, retentionPassed } from '@/lib/privacy'
import { deleteAllRecordings, deleteParticipantRecordings } from './actions'
import { ConfirmButton } from '@/components/ConfirmButton'
import { SubmitButton } from '@/components/SubmitButton'

export default async function Privacy({ searchParams }: PageProps<'/admin/privacy'>) {
  const { supabase } = await requireRole('admin')
  const q = (await searchParams) as { deleted?: string }
  const [{ data: participants }, { data: subs }] = await Promise.all([
    supabase.from('profiles').select('id, name').eq('role', 'participant').order('name'),
    supabase.from('submissions').select('participant_id').not('audio_path', 'is', null),
  ])
  const count = (id: string) => (subs ?? []).filter((s) => s.participant_id === id).length
  const total = subs?.length ?? 0
  const open = retentionPassed(myDate())
  const when = new Date(`${RETENTION_DATE}T00:00:00`).toLocaleDateString('en-MY', { day: 'numeric', month: 'long', year: 'numeric' })

  return (
    <>
      <div className="stack-sm">
        <h1>Data and privacy</h1>
        <p className="muted">Deleting removes the audio files only. Assessments, Passport and feedback records stay, so participants can keep using QALBI.</p>
      </div>
      {q.deleted && (
        <p className="card soft success row" role="status">
          <CircleCheck aria-hidden /> Deleted {q.deleted} audio file(s).
        </p>
      )}

      <section className="card gold stack">
        <div className="row">
          <ShieldCheck aria-hidden />
          <h2>Delete all recordings</h2>
        </div>
        <p>
          The agreed retention date is <strong>{when}</strong>. There are <strong>{total}</strong> recordings stored.
        </p>
        {open ? (
          <form action={deleteAllRecordings} className="stack">
            <label className="choice">
              <input type="checkbox" name="confirm" required /> I understand {total} recordings will be permanently deleted.
            </label>
            <SubmitButton className="danger" pendingLabel="Deleting…">
              Delete all {total} recordings
            </SubmitButton>
          </form>
        ) : (
          <p className="muted">This opens on {when}.</p>
        )}
      </section>

      <section className="stack">
        <h2>Delete on request</h2>
        <div className="table-wrap">
          <table className="stackable">
            <thead>
              <tr>
                <th>Participant</th>
                <th>Recordings</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {participants?.map((p) => (
                <tr key={p.id}>
                  <td data-label="">
                    <strong>{p.name}</strong>
                  </td>
                  <td data-label="Recordings">{count(p.id)}</td>
                  <td data-label="">
                    <form action={deleteParticipantRecordings}>
                      <input type="hidden" name="participant_id" value={p.id} />
                      <ConfirmButton
                        className="danger pill"
                        message={`Permanently delete all ${count(p.id)} of ${p.name}'s recordings? This cannot be undone.`}
                        confirmLabel="Yes, delete"
                        pendingLabel="Deleting…"
                      >
                        Delete recordings
                      </ConfirmButton>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  )
}
