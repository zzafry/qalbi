import { StaffNav } from '@/components/staff/staff-nav'
import { ActionForm } from '@/components/ui/action-form'
import { ConfirmButton } from '@/components/ui/confirm-button'
import { SubmitButton } from '@/components/ui/submit-button'
import { TIME_ZONE } from '@/lib/dates'
import { getStrings } from '@/lib/i18n'
import { hasRole } from '@/lib/roles'
import { requireTeacher } from '@/server/auth-guard'
import { listLogbook, listTopicTitles } from '@/server/data/logbook'
import { addLogbookEntry, removeLogbookEntry } from '../actions'
import { BackLink } from '@/components/ui/back-link'

const SESSIONS = ['teaching1', 'teaching2', 'teaching3'] as const

// SPEC T9: what was taught in each of the 3 teaching sessions, and by whom (§3.2 Learning Content Delivery).
export default async function LogbookPage() {
  const [user, entries, topics] = await Promise.all([requireTeacher(), listLogbook(), listTopicTitles()])
  const { t, lang } = await getStrings()
  const isAdmin = hasRole(user.role, 'admin')
  const title = (topic: { titleMs: string; titleEn: string }) => (lang === 'en' ? topic.titleEn : topic.titleMs)
  return (
    <main className="page stack">
      <StaffNav t={t} isAdmin={isAdmin} />
      <BackLink href="/teacher" label={t.myGroups} />
      <h1>{t.logbook}</h1>
      <p className="hint">{t.logbookHint}</p>

      <ActionForm action={addLogbookEntry} className="card stack-sm">
        <h2>{t.addLogbookEntry}</h2>
        <label>
          {t.teachingSession}
          <select name="session" required>
            {SESSIONS.map((session) => (
              <option key={session} value={session}>
                {t[session]}
              </option>
            ))}
          </select>
        </label>
        <fieldset className="choices">
          <legend>{t.topicsTaught}</legend>
          {topics.map((topic) => (
            <label key={topic.id} className="choice">
              <input type="checkbox" name="topicId" value={topic.id} />
              {title(topic)}
            </label>
          ))}
        </fieldset>
        <label>
          {t.note}
          <textarea name="notes" maxLength={500} rows={2} />
        </label>
        <SubmitButton pendingLabel={t.saving}>{t.addLogbookEntry}</SubmitButton>
      </ActionForm>

      {entries.length === 0 && <p className="muted">{t.noLogbookEntries}</p>}
      {entries.map((entry) => (
        <article key={entry.id} className="card stack-sm">
          <strong>{t[entry.session]}</strong>
          <span className="muted small">
            {entry.teacher?.name ?? '—'} ·{' '}
            {entry.createdAt.toLocaleString('en-GB', { timeZone: TIME_ZONE, dateStyle: 'medium', timeStyle: 'short' })}
          </span>
          <ul>
            {entry.topics.map((topic) => (
              <li key={topic.id}>{title(topic)}</li>
            ))}
          </ul>
          {entry.notes && <p>{entry.notes}</p>}
          {(isAdmin || entry.teacherId === user.id) && (
            <ActionForm action={removeLogbookEntry}>
              <input type="hidden" name="id" value={entry.id} />
              <ConfirmButton
                className="danger-outline pill"
                message={t.deleteEntryConfirm}
                confirmLabel={t.delete}
                cancelLabel={t.cancel}
              >
                {t.delete}
              </ConfirmButton>
            </ActionForm>
          )}
        </article>
      ))}
    </main>
  )
}
