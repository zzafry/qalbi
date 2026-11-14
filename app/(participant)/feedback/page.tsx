import { requireRole } from '@/lib/auth'
import { getStrings } from '@/lib/i18n'
import { BackHome } from '../BackHome'
import { FeedbackForm } from './FeedbackForm'

export default async function Feedback() {
  const { supabase, profile } = await requireRole('participant')
  const { t } = await getStrings()
  const { data: done } = await supabase.from('feedback_forms').select('participant_id').eq('participant_id', profile.id).maybeSingle()
  return (
    <>
      <BackHome href="/passport" />
      <div className="stack-sm">
        <h1>{t.feedbackTitle}</h1>
        <p className="muted">{t.feedbackIntro}</p>
      </div>
      {done ? (
        <p className="card soft success lead">{t.feedbackThanks}</p>
      ) : profile.level !== 'graduated' ? (
        <p className="card">{t.feedbackLocked}</p>
      ) : (
        <FeedbackForm t={t} />
      )}
    </>
  )
}
