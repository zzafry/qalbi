import type { Checklist } from '@/lib/checkpoint'
import type { Level } from '@/lib/progression'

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
            <label key={c.id}>
              {c.name_en} <span className="hint">{c.name_ms}</span>
              <select name={`score_${c.id}`} required defaultValue="">
                <option value="" disabled>
                  Score 1–{c.max_score}
                </option>
                {Array.from({ length: c.max_score }, (_, i) => (
                  <option key={i + 1}>{i + 1}</option>
                ))}
              </select>
            </label>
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
          <legend>Checkpoint: {level}</legend>
          {checklist && (
            <div className="row">
              <span className={`badge ${checklist.recording ? '' : 'grey'}`}>Recording {checklist.recording ? '✓' : '✗'}</span>
              <span className={`badge ${checklist.liveHearing ? '' : 'grey'}`}>Live hearing {checklist.liveHearing ? '✓' : '✗'}</span>
            </div>
          )}
          <label className="choice">
            <input type="checkbox" name="checkpoint" /> This is the {level} checkpoint decision. Proficient unlocks the next level.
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
