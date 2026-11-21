import { CircleCheck } from 'lucide-react'
import { SubmitButton } from '@/components/SubmitButton'
import { requireRole } from '@/lib/auth'
import { saveIndependentUse } from './actions'

export default async function IndependentUse({ searchParams }: PageProps<'/teacher/independent'>) {
  const { saved } = (await searchParams) as { saved?: string }
  const { supabase } = await requireRole('teacher', 'admin')
  const [{ data: participants }, { data: rows }] = await Promise.all([
    supabase.from('profiles').select('id, name').eq('role', 'participant').order('name'),
    supabase.from('independent_use').select('participant_id, sbl, independent'),
  ])
  const value = (id: string, sbl: number) => {
    const r = rows?.find((x) => x.participant_id === id && x.sbl === sbl)
    return r ? (r.independent ? 'yes' : 'no') : ''
  }
  return (
    <>
      <div className="stack-sm">
        <h1>Independent-use checklist</h1>
        <p className="muted">For each self-based learning (SBL) session: did the participant use QALBI without help?</p>
      </div>
      {saved && (
        <p className="card soft success row" role="status">
          <CircleCheck aria-hidden /> Checklist saved.
        </p>
      )}
      <form action={saveIndependentUse} className="stack">
        <div className="table-wrap">
          <table className="stackable">
            <thead>
              <tr>
                <th>Participant</th>
                <th>SBL 1</th>
                <th>SBL 2</th>
                <th>SBL 3</th>
              </tr>
            </thead>
            <tbody>
              {participants?.map((p) => (
                <tr key={p.id}>
                  <td data-label="">
                    <strong>{p.name}</strong>
                    <input type="hidden" name="participant" value={p.id} />
                  </td>
                  {[1, 2, 3].map((sbl) => (
                    <td key={sbl} data-label={`SBL ${sbl}`}>
                      <select name={`sbl${sbl}_${p.id}`} defaultValue={value(p.id, sbl)} aria-label={`${p.name} SBL ${sbl}`}>
                        <option value="">—</option>
                        <option value="yes">Yes, alone</option>
                        <option value="no">Needed help</option>
                      </select>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <SubmitButton className="big" pendingLabel="Saving…">
          Save checklist
        </SubmitButton>
      </form>
    </>
  )
}
