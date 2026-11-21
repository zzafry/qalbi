import { CircleCheck } from 'lucide-react'
import Link from 'next/link'
import { AutoSubmitForm } from '@/components/AutoSubmitForm'
import { CheckAllButton } from '@/components/CheckAllButton'
import { SubmitButton } from '@/components/SubmitButton'
import { requireRole } from '@/lib/auth'
import { SESSIONS, type Session } from '@/lib/reports'
import { SESSION_LABEL } from '@/lib/sessions'
import { saveAttendance } from './actions'

// T6: attendance for every session, with the Day 1 baseline status beside it.
export default async function Attendance({ searchParams }: PageProps<'/teacher/day1'>) {
  const { supabase } = await requireRole('teacher', 'admin')
  const q = (await searchParams) as { session?: string; saved?: string; attendance?: string }
  const session: Session = (SESSIONS as readonly string[]).includes(q.session ?? '') ? (q.session as Session) : 'day1'
  const [{ data: participants }, { data: attendance }, { data: baselines }] = await Promise.all([
    supabase.from('profiles').select('id, name').eq('role', 'participant').order('name'),
    supabase.from('attendance').select('participant_id, present').eq('session', session),
    supabase.from('assessments').select('participant_id').eq('source', 'baseline'),
  ])
  const present = new Set((attendance ?? []).filter((a) => a.present).map((a) => a.participant_id))
  const baseline = new Set((baselines ?? []).map((b) => b.participant_id))

  return (
    <>
      <div className="stack-sm">
        <h1>Attendance</h1>
        <p className="muted">Tick who came, then save. On Day 1, also record each attendee’s baseline recitation.</p>
      </div>
      {q.saved && (
        <p className="card soft success row" role="status">
          <CircleCheck aria-hidden /> Baseline saved.
        </p>
      )}
      {q.attendance && (
        <p className="card soft success row" role="status">
          <CircleCheck aria-hidden /> Attendance saved.
        </p>
      )}
      <AutoSubmitForm className="row">
        <label style={{ flex: 1, minWidth: '14rem' }}>
          Session
          <select name="session" defaultValue={session}>
            {SESSIONS.map((s) => (
              <option key={s} value={s}>
                {SESSION_LABEL[s]}
              </option>
            ))}
          </select>
        </label>
        <button className="secondary" style={{ alignSelf: 'end' }}>
          Show
        </button>
      </AutoSubmitForm>

      <form action={saveAttendance} className="stack">
        <input type="hidden" name="session" value={session} />
        <div className="row between">
          <p>
            <strong>{present.size}</strong> of {participants?.length ?? 0} marked present
          </p>
          <CheckAllButton prefix="present_">Mark all present</CheckAllButton>
        </div>
        <div className="table-wrap">
          <table className="stackable">
            <thead>
              <tr>
                <th>Participant</th>
                <th>Present</th>
                {session === 'day1' && <th>Baseline</th>}
              </tr>
            </thead>
            <tbody>
              {participants?.map((p) => (
                <tr key={p.id}>
                  <td data-label="">
                    <strong>{p.name}</strong>
                    <input type="hidden" name="participant" value={p.id} />
                  </td>
                  <td data-label="Present">
                    <label className="choice">
                      <input type="checkbox" name={`present_${p.id}`} defaultChecked={present.has(p.id)} /> Present
                    </label>
                  </td>
                  {session === 'day1' && (
                    <td data-label="Baseline">
                      {baseline.has(p.id) ? (
                        <span className="badge">Recorded ✓</span>
                      ) : (
                        <Link className="button secondary pill" href={`/teacher/live-log?participant=${p.id}&source=baseline&session=day1`}>
                          Record baseline
                        </Link>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <SubmitButton className="big" pendingLabel="Saving…">
          Save attendance
        </SubmitButton>
      </form>
    </>
  )
}
