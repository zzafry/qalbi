import { ShieldCheck } from 'lucide-react'
import { SubmitButton } from '@/components/SubmitButton'
import { requireRole } from '@/lib/auth'
import { getStrings } from '@/lib/i18n'
import { isUnlocked, type Level } from '@/lib/progression'
import { agreeToRecording } from './actions'
import { SubmitForm } from './SubmitForm'

export default async function Submit() {
  const { supabase, profile } = await requireRole('participant')
  const { lang, t } = await getStrings()

  // First time only: consent before any recording (SPEC P6). RLS also refuses submissions without it.
  if (!profile.recording_consent_at) {
    return (
      <>
        <h1>{t.consentTitle}</h1>
        <section className="card stack">
          <span className="icon-circle" aria-hidden>
            <ShieldCheck size={28} />
          </span>
          <ul className="stack lead">
            <li>{t.consentWho}</li>
            <li>{t.consentWhy}</li>
            <li>{t.consentWhen}</li>
          </ul>
        </section>
        <form action={agreeToRecording}>
          <SubmitButton className="big" pendingLabel={t.pleaseWait}>
            {t.consentAgree}
          </SubmitButton>
        </form>
      </>
    )
  }

  const { data } = await supabase.from('topics').select('id, level, title_ms, title_en').order('id')
  const topics = ((data ?? []) as { id: number; level: Level; title_ms: string; title_en: string }[])
    .filter((topic) => isUnlocked(topic.level, profile.level))
    .map((topic) => ({ id: topic.id, title: topic[`title_${lang}`] }))

  return (
    <>
      <h1>{t.homeSubmit}</h1>
      <section className="card soft stack">
        <h2>{t.tutorialTitle}</h2>
        <ol className="steps">
          <li>{t.tutorial1}</li>
          <li>{t.tutorial2}</li>
          <li>{t.tutorial3}</li>
        </ol>
      </section>
      {topics.length ? <SubmitForm userId={profile.id} topics={topics} t={t} /> : <p className="card">{t.nothingYet}</p>}
    </>
  )
}
