import Link from 'next/link'
import { PenLine } from 'lucide-react'
import { StaffNav } from '@/components/staff/staff-nav'
import { ActionForm } from '@/components/ui/action-form'
import { ConfirmButton } from '@/components/ui/confirm-button'
import { SubmitButton } from '@/components/ui/submit-button'
import { getStrings } from '@/lib/i18n'
import { notesAreEmpty } from '@/lib/notes'
import { LEVEL_LABELS, LEVELS } from '@/lib/progress'
import { hasRole } from '@/lib/roles'
import { requireTeacher } from '@/server/auth-guard'
import { listTopicsForEditing } from '@/server/data/content'
import { addTopic, removeTopic } from '../../admin/actions'
import { BackLink } from '@/components/ui/back-link'

// SPEC T7: every topic. Open one to edit notes or add audio; changes show publicly at once.
export default async function ContentPage() {
  const [user, topics] = await Promise.all([requireTeacher(), listTopicsForEditing()])
  const { t, lang } = await getStrings()
  const isAdmin = hasRole(user.role, 'admin')
  return (
    <main className="page stack">
      <StaffNav t={t} isAdmin={isAdmin} />
      <BackLink href="/teacher" label={t.myGroups} />
      <h1>{t.content}</h1>
      <p className="hint">{t.editHint}</p>
      {LEVELS.map((level) => (
        <section key={level} className="stack-sm">
          <h2>{t[LEVEL_LABELS[level]]}</h2>
          {topics
            .filter((topic) => topic.level === level)
            .map((topic) => {
              return (
                <div key={topic.id} className="stack-sm">
                  <Link className="card stack-sm" href={`/teacher/content/${topic.id}`}>
                    <strong>{lang === 'en' ? topic.titleEn : topic.titleMs}</strong>
                    {notesAreEmpty(topic.notesMs) && (
                      <span className="badge grey">
                        <PenLine size={14} aria-hidden /> {t.statusEmpty}
                      </span>
                    )}
                  </Link>
                  {isAdmin && (
                    <ActionForm action={removeTopic}>
                      <input type="hidden" name="id" value={topic.id} />
                      <ConfirmButton
                        className="danger-outline pill"
                        message={t.deleteTopicConfirm}
                        confirmLabel={t.delete}
                        cancelLabel={t.cancel}
                      >
                        {t.delete}
                      </ConfirmButton>
                    </ActionForm>
                  )}
                </div>
              )
            })}
        </section>
      ))}

      {isAdmin && (
        <ActionForm action={addTopic} className="card stack-sm">
          <h2>{t.addTopic}</h2>
          <label>
            {t.level}
            <select name="level" defaultValue="basic">
              {LEVELS.map((level) => (
                <option key={level} value={level}>
                  {t[LEVEL_LABELS[level]]}
                </option>
              ))}
            </select>
          </label>
          <label>
            {t.titleMs}
            <input name="titleMs" maxLength={150} required />
          </label>
          <label>
            {t.titleEn}
            <input name="titleEn" maxLength={150} required />
          </label>
          <label>
            {t.surahRange}
            <input name="surahRange" maxLength={150} />
          </label>
          <SubmitButton pendingLabel={t.saving}>{t.addTopic}</SubmitButton>
        </ActionForm>
      )}
    </main>
  )
}
