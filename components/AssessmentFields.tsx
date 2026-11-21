import type { Checklist } from '@/lib/checkpoint'
import { type Level, LEVEL_LABEL } from '@/lib/progression'

type Criterion = { id: number; name_en: string; name_ms: string; max_score: number }

// Form fields read by saveAssessment() in lib/assess.ts. Shared by recording review, live/paper hearings and baseline.
export function AssessmentFields({
  criteria,
  level,
  checklist,
  allowCheckpoint,
  decisionRequired = true,
}: {
  criteria: Criterion[]
  level: Level
  checklist?: Checklist
  allowCheckpoint: boolean
  decisionRequired?: boolean
}) {
  return (
    <>
      <fieldset>
        <legend>Rubric</legend>
        <div className="grid-2">
          {criteria.map((c) => (
            <fieldset key={c.id} className="score-group">
              <legend>
                {c.name_en} <span className="hint">{c.name_ms}</span>
              </legend>
              <div className="scores" style={{ gridTemplateColumns: `repeat(${c.max_score}, minmax(0, 1fr))` }}>
                {Array.from({ length: c.max_score }, (_, i) => (
                  <label key={i + 1} className="choice score">
                    <input type="radio" name={`score_${c.id}`} value={i + 1} required className="visually-hidden" />
                    {i + 1}
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
        </div>
        <label className="choice">
          <input type="checkbox" name="needed_help" /> Needed extra guidance
          <span className="hint">(feeds the 70% unaided KPI)</span>
        </label>
      </fieldset>

      <fieldset>
        <legend>Decision{decisionRequired ? '' : ' (optional)'}</legend>
        <div className="choices inline">
          <label className="choice">
            <input type="radio" name="decision" value="proficient" required={decisionRequired} /> Proficient
          </label>
          <label className="choice">
            <input type="radio" name="decision" value="further_practice" /> Further practice
          </label>
          <label className="choice">
            <input type="radio" name="decision" value="individual_guidance" /> Individual guidance
          </label>
        </div>
      </fieldset>

      {allowCheckpoint && level !== 'graduated' && (
        <fieldset>
          <legend>Checkpoint: {LEVEL_LABEL[level]}</legend>
          {checklist && (
            <div className="row">
              <span className={`badge ${checklist.recording ? '' : 'grey'}`}>Recording {checklist.recording ? '✓' : '✗'}</span>
              <span className={`badge ${checklist.liveHearing ? '' : 'grey'}`}>Live hearing {checklist.liveHearing ? '✓' : '✗'}</span>
            </div>
          )}
          <label className="choice">
            <input type="checkbox" name="checkpoint" /> This is the {LEVEL_LABEL[level]} checkpoint decision. Proficient unlocks the next level.
          </label>
        </fieldset>
      )}

      <label>
        Feedback for the participant <span className="hint">Shown in their Passport, so write simply. BM is best.</span>
        <textarea name="feedback" rows={4} />
      </label>
    </>
  )
}
