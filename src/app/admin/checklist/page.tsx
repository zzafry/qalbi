import { StaffNav } from '@/components/staff/staff-nav'
import { ActionForm } from '@/components/ui/action-form'
import { SubmitButton } from '@/components/ui/submit-button'
import { getStrings } from '@/lib/i18n'
import type { Strings } from '@/lib/strings'
import { listCriteria } from '@/server/data/checklist'
import { addCriterion, editCriterion } from '../actions'
import { BackLink } from '@/components/ui/back-link'

type Values = { nameMs: string; nameEn: string; maxScore: number; position: number; active: boolean }

function CriterionFields({ values, t }: { values: Values; t: Strings }) {
  return (
    <>
      <label>
        {t.nameMs}
        <input name="nameMs" defaultValue={values.nameMs} maxLength={100} required />
      </label>
      <label>
        {t.nameEn}
        <input name="nameEn" defaultValue={values.nameEn} maxLength={100} required />
      </label>
      <div className="grid-2">
        <label>
          {t.maxScore}
          <input name="maxScore" type="number" min={2} max={10} defaultValue={values.maxScore} required />
        </label>
        <label>
          {t.position}
          <input name="position" type="number" min={0} max={999} defaultValue={values.position} required />
        </label>
      </div>
      <label className="choice">
        <input type="checkbox" name="active" defaultChecked={values.active} />
        {t.active}
      </label>
    </>
  )
}

export default async function ChecklistPage() {
  const criteria = await listCriteria()
  const { t } = await getStrings()
  const nextPosition = Math.max(0, ...criteria.map((c) => c.position)) + 1
  return (
    <main className="page stack">
      <StaffNav t={t} isAdmin />
      <BackLink href="/admin" label={t.committee} />
      <h1>{t.checklist}</h1>
      <p className="hint">{t.checklistHint}</p>
      {criteria.map((criterion) => (
        <ActionForm key={criterion.id} action={editCriterion} className="card stack-sm">
          <input type="hidden" name="id" value={criterion.id} />
          <CriterionFields values={criterion} t={t} />
          <SubmitButton className="secondary pill" pendingLabel={t.saving}>
            {t.save}
          </SubmitButton>
        </ActionForm>
      ))}
      <ActionForm action={addCriterion} className="card stack-sm">
        <h2>{t.addCriterion}</h2>
        <CriterionFields values={{ nameMs: '', nameEn: '', maxScore: 3, position: nextPosition, active: true }} t={t} />
        <SubmitButton pendingLabel={t.saving}>{t.addCriterion}</SubmitButton>
      </ActionForm>
    </main>
  )
}
