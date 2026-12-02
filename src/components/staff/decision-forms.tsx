import { recordDecision } from '@/app/teacher/actions'
import { ActionForm } from '@/components/ui/action-form'
import { SubmitButton } from '@/components/ui/submit-button'
import { LEVELS, type Level } from '@/lib/progress'
import type { Strings } from '@/lib/strings'
import type { Decision } from '@/server/data/facilitation'

const LEVEL_LABELS: Record<Level, keyof Strings> = {
  basic: 'levelBasic',
  intermediate: 'levelIntermediate',
  advanced: 'levelAdvanced',
}

const DECISIONS: [Decision, keyof Strings][] = [
  ['proficient', 'decisionProficient'],
  ['further_practice', 'decisionFurtherPractice'],
  ['individual_guidance', 'decisionIndividualGuidance'],
]

type Saved = { level: Level; decision: Decision; neededHelp: boolean; feedback: string | null }

// One decision per level (SPEC T5). The facilitator decides; the software never does.
export function DecisionForms({ childId, saved, t }: { childId: number; saved: Saved[]; t: Strings }) {
  return (
    <section id="decisions" className="card stack">
      <h2>{t.decisions}</h2>
      <p className="hint">{t.decisionHint}</p>
      {LEVELS.map((level) => {
        const record = saved.find((s) => s.level === level)
        return (
          <ActionForm key={level} action={recordDecision} className="stack-sm">
            <input type="hidden" name="childId" value={childId} />
            <input type="hidden" name="level" value={level} />
            <fieldset className="choices">
              <legend>{t[LEVEL_LABELS[level]]}</legend>
              {DECISIONS.map(([decision, label]) => (
                <label key={decision} className="choice">
                  <input
                    type="radio"
                    name="decision"
                    value={decision}
                    defaultChecked={record?.decision === decision}
                    required
                  />
                  {t[label]}
                </label>
              ))}
            </fieldset>
            <label className="choice">
              <input type="checkbox" name="neededHelp" defaultChecked={record?.neededHelp} />
              {t.neededHelp}
            </label>
            <label>
              {t.teacherFeedback}
              <textarea name="feedback" maxLength={500} rows={2} defaultValue={record?.feedback ?? ''} />
            </label>
            <SubmitButton className="secondary" pendingLabel={t.saving}>
              {t.save}
            </SubmitButton>
          </ActionForm>
        )
      })}
    </section>
  )
}
