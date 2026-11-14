'use client'

import { Frown, Meh, Smile } from 'lucide-react'
import { useActionState } from 'react'
import type { Strings } from '@/lib/strings'
import { submitFeedback } from './actions'

export function FeedbackForm({ t }: { t: Strings }) {
  const [result, action, pending] = useActionState(submitFeedback, null)
  if (result === 'sent') return <p className="card soft success lead" role="status">{t.feedbackThanks}</p>
  const faces = [
    ['agree', Smile, t.feedbackAgree],
    ['neutral', Meh, t.feedbackNeutral],
    ['disagree', Frown, t.feedbackDisagree],
  ] as const
  return (
    <form action={action} className="stack">
      {(['q1', 'q2', 'q3'] as const).map((q, i) => (
        <fieldset key={q}>
          <legend>
            {i + 1}. {t[`feedbackQ${i + 1}` as 'feedbackQ1']}
          </legend>
          <div className="faces">
            {faces.map(([value, Icon, label]) => (
              <label key={value} className="choice face">
                <input type="radio" name={q} value={value} className="visually-hidden" required />
                <Icon aria-hidden />
                {label}
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      <label>
        {t.feedbackComments}
        <textarea name="comments" rows={4} maxLength={2000} />
      </label>
      {result === 'incomplete' && <p className="error" role="alert">{t.feedbackIncomplete}</p>}
      <button className="big" disabled={pending}>
        {t.feedbackSubmit}
      </button>
    </form>
  )
}
