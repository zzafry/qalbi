import { requireRole } from '@/lib/auth'
import { addAudio, deleteAudio, saveTopic } from './actions'

type Topic = { id: number; title_en: string; surah_range: string; notes_ms: string; notes_en: string; approved_at: string | null }
type Audio = { id: number; topic_id: number; surah: string; url: string; approved_at: string | null }

const approval = (at: string | null) => (at ? '✓ approved' : 'waiting for teacher approval')

export default async function Content() {
  const { supabase } = await requireRole('admin')
  const [topics, audio] = await Promise.all([
    supabase.from('topics').select('id, title_en, surah_range, notes_ms, notes_en, approved_at').order('id'),
    supabase.from('model_audio').select('id, topic_id, surah, url, approved_at').order('id'),
  ])
  return (
    <>
      <h1>Content</h1>
      {((topics.data ?? []) as Topic[]).map((topic) => (
        <section key={topic.id} className="card stack">
          <h2>
            {topic.id}. {topic.title_en}
          </h2>
          <p className="muted">
            {topic.surah_range} · notes {approval(topic.approved_at)}
          </p>
          <form action={saveTopic} className="stack">
            <input type="hidden" name="id" value={topic.id} />
            <label>
              Notes (BM)
              <textarea name="notes_ms" rows={5} defaultValue={topic.notes_ms} />
            </label>
            <label>
              Notes (EN)
              <textarea name="notes_en" rows={5} defaultValue={topic.notes_en} />
            </label>
            <button>Save notes</button>
          </form>
          <h3>Model audio</h3>
          {((audio.data ?? []) as Audio[])
            .filter((a) => a.topic_id === topic.id)
            .map((a) => (
              <form key={a.id} action={deleteAudio} className="row">
                <input type="hidden" name="id" value={a.id} />
                <span>
                  {a.surah} · {approval(a.approved_at)}
                </span>
                <audio controls preload="none" src={a.url} />
                <button className="secondary">Remove</button>
              </form>
            ))}
          <form action={addAudio} className="row">
            <input type="hidden" name="topic_id" value={topic.id} />
            <input name="surah" placeholder="Surah, e.g. al-Nas" required aria-label="Surah" />
            <input name="url" type="url" placeholder="https://…mp3" required aria-label="Audio link" />
            <button className="secondary">Add audio</button>
          </form>
        </section>
      ))}
    </>
  )
}
