import { SubmitButton } from '@/components/SubmitButton'
import { requireRole } from '@/lib/auth'
import { type Level, LEVEL_LABEL } from '@/lib/progression'
import { saveFollowup } from './actions'

export default async function Day2() {
  const { supabase } = await requireRole('teacher', 'admin')
  const [{ data: participants }, { data: followups }] = await Promise.all([
    supabase.from('profiles').select('id, name, level').eq('role', 'participant').order('name'),
    supabase.from('followups').select('participant_id, improvement_areas, follow_up_date'),
  ])
  return (
    <>
      <div className="stack-sm">
        <h1>Day 2 follow-up</h1>
        <p className="muted">Note what each participant should keep improving, and when the 1-month follow-up is. Participants see this in their Passport.</p>
      </div>
      <div className="grid-2">
        {participants?.map((p) => {
          const f = followups?.find((x) => x.participant_id === p.id)
          return (
            <form key={p.id} action={saveFollowup} className="card stack">
              <input type="hidden" name="participant_id" value={p.id} />
              <div className="row between">
                <h2>{p.name}</h2>
                <span className="badge grey">{LEVEL_LABEL[p.level as Level]}</span>
              </div>
              <label>
                Improvement areas
                <textarea name="improvement_areas" rows={3} defaultValue={f?.improvement_areas ?? ''} />
              </label>
              <label>
                Follow-up date
                <input type="date" name="follow_up_date" defaultValue={f?.follow_up_date ?? ''} />
              </label>
              <SubmitButton className="secondary" pendingLabel="Saving…">
                {f ? 'Update' : 'Save'}
              </SubmitButton>
            </form>
          )
        })}
      </div>
    </>
  )
}
