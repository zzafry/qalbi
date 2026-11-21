import { SubmitButton } from '@/components/SubmitButton'
import { requireRole } from '@/lib/auth'
import { addCriterion, saveCriterion } from './actions'

type Criterion = { id?: number; position: number; name_ms: string; name_en: string; max_score: number; active: boolean }

function CriterionFields({ c }: { c: Criterion }) {
  return (
    <>
      <div className="grid-2">
        <label>
          Name (BM)
          <input name="name_ms" defaultValue={c.name_ms} required />
        </label>
        <label>
          Name (EN)
          <input name="name_en" defaultValue={c.name_en} required />
        </label>
        <label>
          Maximum score
          <input name="max_score" type="number" min={1} max={10} defaultValue={c.max_score} required />
        </label>
        <label>
          Order
          <input name="position" type="number" defaultValue={c.position} />
        </label>
      </div>
      <label className="choice">
        <input type="checkbox" name="active" defaultChecked={c.active} /> Used in new assessments
      </label>
    </>
  )
}

export default async function Rubric() {
  const { supabase } = await requireRole('admin')
  const { data } = await supabase.from('rubric_criteria').select('*').order('position')
  const criteria = (data ?? []) as Criterion[]
  return (
    <>
      <div className="stack-sm">
        <h1>Rubric</h1>
        <p className="muted">The draft rubric (SPEC Decision 7) is loaded. Replace it with the teachers’ final criteria. Changes don’t alter assessments already saved.</p>
      </div>
      {criteria.map((c) => (
        <form key={c.id} action={saveCriterion} className={`card stack ${c.active ? '' : 'soft'}`}>
          <input type="hidden" name="id" value={c.id} />
          <CriterionFields c={c} />
          <SubmitButton className="secondary" pendingLabel="Saving…">
            Save
          </SubmitButton>
        </form>
      ))}
      <form action={addCriterion} className="card stack">
        <h2>Add a criterion</h2>
        <CriterionFields c={{ position: criteria.length + 1, name_ms: '', name_en: '', max_score: 3, active: true }} />
        <SubmitButton pendingLabel="Adding…">Add criterion</SubmitButton>
      </form>
    </>
  )
}
