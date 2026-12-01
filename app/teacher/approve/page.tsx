import { CircleCheck } from 'lucide-react'
import { Notes } from '@/components/Notes'
import { SubmitButton } from '@/components/SubmitButton'
import { requireRole } from '@/lib/auth'
import { approve } from './actions'

type Item = { id: number; label: string; detail: string; approved_at: string | null; approver: string | null; audio?: string; notes?: { ms: string; en: string } }

function ApprovalList({ title, table, items }: { title: string; table: string; items: Item[] }) {
  const waiting = items.filter((i) => !i.approved_at).length
  return (
    <section className="stack">
      <div className="row between">
        <h2>{title}</h2>
        <span className={`badge ${waiting ? 'gold' : ''}`}>{waiting ? `${waiting} waiting` : 'all approved'}</span>
      </div>
      {items.length === 0 && <p className="muted">None yet. Add these under Content.</p>}
      {items.map((item) => (
        <div key={item.id} className="card stack-sm">
          <strong>{item.label}</strong>
          {item.notes ? (
            <div className="grid-2">
              {(['ms', 'en'] as const).map((l) => (
                <div key={l} className="stack-sm approve-notes">
                  <span className="badge grey">{l === 'ms' ? 'BM' : 'EN'}</span>
                  {item.notes![l] ? <Notes value={item.notes![l]} /> : <p className="error small">Empty: learners using {l === 'ms' ? 'BM' : 'EN'} will see nothing.</p>}
                </div>
              ))}
            </div>
          ) : (
            <p className="notes muted small">{item.detail}</p>
          )}
          {item.audio && <audio controls preload="none" src={item.audio} />}
          {item.approved_at ? (
            <p className="success row small">
              <CircleCheck size={20} aria-hidden /> Approved by {item.approver ?? 'unknown'} on {new Date(item.approved_at).toLocaleDateString('en-MY')}
            </p>
          ) : (
            <form action={approve}>
              <input type="hidden" name="table" value={table} />
              <input type="hidden" name="id" value={item.id} />
              <SubmitButton pendingLabel="Approving…">Approve</SubmitButton>
            </form>
          )}
        </div>
      ))}
    </section>
  )
}

// T10: nothing reaches participants until a teacher signs it off; the approver and date are recorded.
export default async function Approve() {
  const { supabase } = await requireRole('teacher', 'admin')
  const [topics, audio, exercises] = await Promise.all([
    supabase.from('topics').select('id, title_en, notes_ms, notes_en, approved_at, profiles(name)').order('id'),
    supabase.from('model_audio').select('id, surah, url, reciter, approved_at, profiles(name), topics(title_en)').order('topic_id'),
    supabase.from('exercises').select('id, body_ms, body_en, approved_at, profiles(name), topics(title_en)').order('topic_id'),
  ])
  const name = (p: unknown) => (p as { name: string } | null)?.name ?? null
  const title = (p: unknown) => (p as { title_en: string } | null)?.title_en ?? ''
  return (
    <>
      <div className="stack-sm">
        <h1>Approve content</h1>
        <p className="muted">Participants only see notes, audio and exercises after a teacher approves them. Editing an item later needs a fresh approval.</p>
      </div>
      <ApprovalList
        title="Topic notes"
        table="topics"
        items={(topics.data ?? []).map((t) => ({ id: t.id, label: `${t.id}. ${t.title_en}`, detail: '', notes: { ms: t.notes_ms, en: t.notes_en }, approved_at: t.approved_at, approver: name(t.profiles) }))}
      />
      <ApprovalList
        title="Model audio"
        table="model_audio"
        items={(audio.data ?? []).map((a) => ({ id: a.id, label: `${a.surah} (${a.reciter})`, detail: `${title(a.topics)} · ${a.url}`, approved_at: a.approved_at, approver: name(a.profiles), audio: a.url }))}
      />
      <ApprovalList
        title="Extra exercises"
        table="exercises"
        items={(exercises.data ?? []).map((e) => ({ id: e.id, label: title(e.topics), detail: `BM: ${e.body_ms}\nEN: ${e.body_en}`, approved_at: e.approved_at, approver: name(e.profiles) }))}
      />
    </>
  )
}
