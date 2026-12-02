import { recordAssessment } from '@/app/teacher/actions'
import { ActionForm } from '@/components/ui/action-form'
import { SubmitButton } from '@/components/ui/submit-button'
import { type Criterion, parseScores, totalScore } from '@/lib/assessment'
import type { Lang, Strings } from '@/lib/strings'

type Props = {
  childId: number
  kind: 'pre' | 'post'
  criteria: Criterion[]
  saved?: { scores: unknown; note: string | null }
  lang: Lang
  t: Strings
}

// The same checklist for the pre- and post-assessment, so the report can compare them.
export function AssessmentForm({ childId, kind, criteria, saved, lang, t }: Props) {
  const savedScores = parseScores(saved?.scores)
  const total = totalScore(savedScores)
  return (
    <section id={kind} className="card stack-sm">
      <h2>{kind === 'pre' ? t.preAssessment : t.postAssessment}</h2>
      {saved && (
        <p className="badge">
          {t.savedBy} · {t.total}: {total.score} / {total.max}
        </p>
      )}
      {criteria.length === 0 ? (
        <p className="muted">{t.noCriteria}</p>
      ) : (
        <ActionForm action={recordAssessment} className="stack-sm">
          <input type="hidden" name="childId" value={childId} />
          <input type="hidden" name="kind" value={kind} />
          <p className="hint">{t.scoreHint}</p>
          {criteria.map((criterion) => {
            const previous = savedScores.find((s) => s.id === criterion.id)?.score
            return (
              <fieldset key={criterion.id} className="stack-sm">
                <legend>{lang === 'en' ? criterion.nameEn : criterion.nameMs}</legend>
                <div className="scores" style={{ gridTemplateColumns: `repeat(${criterion.maxScore}, 1fr)` }}>
                  {Array.from({ length: criterion.maxScore }, (_, i) => i + 1).map((score) => (
                    <label key={score} className="choice score">
                      <input
                        type="radio"
                        name={`score_${criterion.id}`}
                        value={score}
                        defaultChecked={previous === score}
                        required
                      />
                      {score}
                    </label>
                  ))}
                </div>
              </fieldset>
            )
          })}
          <label>
            {t.note}
            <textarea name="note" maxLength={500} rows={2} defaultValue={saved?.note ?? ''} />
          </label>
          <SubmitButton pendingLabel={t.saving}>{t.save}</SubmitButton>
        </ActionForm>
      )}
    </section>
  )
}
