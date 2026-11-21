import { Trash2 } from 'lucide-react'
import { ConfirmButton } from '@/components/ConfirmButton'
import { SubmitButton } from '@/components/SubmitButton'
import { requireRole } from '@/lib/auth'
import { SESSIONS, type Session } from '@/lib/reports'
import { SESSION_LABEL } from '@/lib/sessions'
import { addLogEntry, deleteLogEntry } from './actions'

export default async function Logbook() {
  const { supabase } = await requireRole('teacher', 'admin')
  const [{ data: topics }, { data: entries }] = await Promise.all([
    supabase.from('topics').select('id, title_en').order('id'),
    supabase.from('logbook').select('id, session, notes, created_at, topics(id, title_en), profiles(name)').order('created_at', { ascending: false }),
  ])
  return (
    <>
      <div className="stack-sm">
        <h1>Log Book</h1>
        <p className="muted">Record which topic was taught in each session.</p>
      </div>
      <form action={addLogEntry} className="card stack">
        <div className="grid-2">
          <label>
            Session
            <select name="session" required defaultValue="day1">
              {SESSIONS.map((s) => (
                <option key={s} value={s}>
                  {SESSION_LABEL[s]}
                </option>
              ))}
            </select>
          </label>
          <label>
            Topic
            <select name="topic_id" defaultValue="">
              <option value="">General / revision</option>
              {topics?.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.id}. {t.title_en}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label>
          Notes
          <textarea name="notes" rows={3} />
        </label>
        <SubmitButton pendingLabel="Saving…">Add to Log Book</SubmitButton>
      </form>
      <div className="stack">
        {entries?.map((e) => {
          const topic = e.topics as unknown as { id: number; title_en: string } | null
          return (
            <div key={e.id} className="card stack-sm">
              <div className="row between">
                <div className="row">
                  <span className="badge">{SESSION_LABEL[e.session as Session] ?? e.session}</span>
                  <strong>{topic ? `${topic.id}. ${topic.title_en}` : 'General'}</strong>
                </div>
                <form action={deleteLogEntry}>
                  <input type="hidden" name="id" value={e.id} />
                  <ConfirmButton aria-label="Delete entry" message="Delete this Log Book entry?" confirmLabel="Yes, delete" pendingLabel="Deleting…">
                    <Trash2 size={18} aria-hidden />
                  </ConfirmButton>
                </form>
              </div>
              {e.notes && <p className="notes">{e.notes}</p>}
              <p className="muted small">
                {(e.profiles as unknown as { name: string } | null)?.name} · {new Date(e.created_at).toLocaleDateString('en-MY')}
              </p>
            </div>
          )
        })}
      </div>
    </>
  )
}
