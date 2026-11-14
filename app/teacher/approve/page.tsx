import { requireRole } from '@/lib/auth'
import { approve } from './actions'

type Item = { id: number; label: string; detail: string; approved_at: string | null; profiles: { name: string } | null }

function ApprovalList({ title, table, items }: { title: string; table: string; items: Item[] }) {
  return (
    <section className="stack">
      <h2>{title}</h2>
      {items.length === 0 && <p className="muted">None yet.</p>}
      {items.map((item) => (
        <div key={item.id} className="card">
          <strong>{item.label}</strong>
          <span className="notes muted">{item.detail}</span>
          {item.approved_at ? (
            <span className="success">
              ✓ Approved by {item.profiles?.name ?? 'unknown'} on {new Date(item.approved_at).toLocaleDateString('en-MY')}
            </span>
          ) : (
            <form action={approve}>
              <input type="hidden" name="table" value={table} />
              <input type="hidden" name="id" value={item.id} />
              <button>Approve</button>
            </form>
          )}
        </div>
      ))}
    </section>
  )
}

export default async function Approve() {
  const { supabase } = await requireRole('teacher', 'admin')
  const [topics, audio] = await Promise.all([
    supabase.from('topics').select('id, title_en, notes_ms, notes_en, approved_at, profiles(name)').order('id'),
    supabase.from('model_audio').select('id, surah, url, reciter, approved_at, profiles(name), topics(title_en)').order('topic_id'),
  ])
  return (
    <>
      <h1>Approve content</h1>
      <p>Participants only see notes and audio after a teacher approves them.</p>
      <ApprovalList
        title="Topic notes"
        table="topics"
        items={((topics.data ?? []) as unknown as (Item & { title_en: string; notes_ms: string; notes_en: string })[]).map((t) => ({
          ...t,
          label: `${t.id}. ${t.title_en}`,
          detail: `BM: ${t.notes_ms}\nEN: ${t.notes_en}`,
        }))}
      />
      <ApprovalList
        title="Model audio"
        table="model_audio"
        items={((audio.data ?? []) as unknown as (Item & { surah: string; url: string; reciter: string; topics: { title_en: string } })[]).map((a) => ({
          ...a,
          label: `${a.surah} (${a.reciter})`,
          detail: `${a.topics.title_en} · ${a.url}`,
        }))}
      />
    </>
  )
}
