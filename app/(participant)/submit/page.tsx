import { requireRole } from '@/lib/auth'
import { getStrings } from '@/lib/i18n'
import { isUnlocked, type Level } from '@/lib/progression'
import { BackHome } from '../BackHome'
import { agreeToRecording } from './actions'
import { SubmitForm } from './SubmitForm'

export default async function Submit() {
  const { supabase, profile } = await requireRole('participant')
  const { lang, t } = await getStrings()

  // First time only: consent before any recording (SPEC P6). RLS also refuses submissions without it.
  if (!profile.recording_consent_at) {
    return (
      <>
        <BackHome />
        <h1>{t.consentTitle}</h1>
        <ul className="stack">
          <li>{t.consentWho}</li>
          <li>{t.consentWhy}</li>
          <li>{t.consentWhen}</li>
        </ul>
        <form action={agreeToRecording}>
          <button className="big">{t.consentAgree}</button>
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
      <BackHome />
      <h1>{t.homeSubmit}</h1>
      <section className="card">
        <h2>{t.tutorialTitle}</h2>
        <p>{t.tutorial1}</p>
        <p>{t.tutorial2}</p>
        <p>{t.tutorial3}</p>
      </section>
      {topics.length ? <SubmitForm userId={profile.id} topics={topics} t={t} /> : <p>{t.nothingYet}</p>}
    </>
  )
}
