import { Frown, Meh, Smile } from 'lucide-react'
import { recordFeedback } from '@/app/teacher/actions'
import { ActionForm } from '@/components/ui/action-form'
import { SubmitButton } from '@/components/ui/submit-button'
import { FEEDBACK_QUESTIONS } from '@/lib/feedback'
import type { Strings } from '@/lib/strings'

const FACES = [
  [1, Frown, 'faceNo'],
  [2, Meh, 'faceOkay'],
  [3, Smile, 'faceYes'],
] as const

// Child-facing: big faces with words under them, so colour and icon aren't the only signal.
export function FeedbackForm({ childId, saved, t }: { childId: number; saved: unknown; t: Strings }) {
  const previous = (saved ?? {}) as Record<string, unknown>
  return (
    <ActionForm action={recordFeedback} className="stack">
      <input type="hidden" name="childId" value={childId} />
      {FEEDBACK_QUESTIONS.map((question) => (
        <fieldset key={question} className="stack-sm">
          <legend className="lead">{t[question]}</legend>
          <div className="faces">
            {FACES.map(([value, Icon, label]) => (
              <label key={value} className="choice face">
                <input
                  type="radio"
                  name={question}
                  value={value}
                  defaultChecked={previous[question] === value}
                  required
                />
                <Icon aria-hidden />
                {t[label]}
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      <SubmitButton className="big" pendingLabel={t.saving}>
        {t.send}
      </SubmitButton>
    </ActionForm>
  )
}
