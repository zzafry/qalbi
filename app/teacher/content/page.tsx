import { Trash2 } from 'lucide-react'
import { AutoSubmitForm } from '@/components/AutoSubmitForm'
import { ConfirmButton } from '@/components/ConfirmButton'
import { RichTextEditor } from '@/components/RichTextEditor'
import { SubmitButton } from '@/components/SubmitButton'
import { requireRole } from '@/lib/auth'
import { firstSurahIn } from '@/lib/quran'
import { AudioAdder } from './AudioAdder'
import { addExercise, deleteItem, saveTopic } from './actions'

type Topic = { id: number; title_en: string; surah_range: string; notes_ms: string; notes_en: string; approved_at: string | null }
type Audio = { id: number; topic_id: number; surah: string; url: string; approved_at: string | null }
type Exercise = { id: number; topic_id: number; body_ms: string; body_en: string; approved_at: string | null }

const Approval = ({ at }: { at: string | null }) => <span className={`badge ${at ? '' : 'gold'}`}>{at ? 'approved' : 'waiting for approval'}</span>

function DeleteButton({ table, id }: { table: string; id: number }) {
  return (
    <form action={deleteItem}>
      <input type="hidden" name="table" value={table} />
      <input type="hidden" name="id" value={id} />
      <ConfirmButton aria-label="Remove" message="Remove this item? Participants will no longer see it." confirmLabel="Yes, remove" pendingLabel="Removing…">
        <Trash2 size={18} aria-hidden />
      </ConfirmButton>
    </form>
  )
}

export default async function Content({ searchParams }: PageProps<'/teacher/content'>) {
  const { supabase } = await requireRole('teacher', 'admin')
  const q = (await searchParams) as { topic?: string }
  const [topics, audio, exercises] = await Promise.all([
    supabase.from('topics').select('id, title_en, surah_range, notes_ms, notes_en, approved_at').order('id'),
    supabase.from('model_audio').select('id, topic_id, surah, url, approved_at').order('id'),
    supabase.from('exercises').select('id, topic_id, body_ms, body_en, approved_at').order('id'),
  ])
  const all = (topics.data ?? []) as Topic[]
  const topic = all.find((t) => t.id === Number(q.topic)) ?? all[0]
  if (!topic) return <h1>Content</h1>
  const topicAudio = ((audio.data ?? []) as Audio[]).filter((a) => a.topic_id === topic.id)
  const topicExercises = ((exercises.data ?? []) as Exercise[]).filter((e) => e.topic_id === topic.id)

  return (
    <>
      <div className="stack-sm">
        <h1>Content</h1>
        <p className="muted">Changes stay hidden from participants until a teacher approves them.</p>
      </div>
      <AutoSubmitForm className="row">
        <label style={{ flex: 1, minWidth: '14rem' }}>
          Topic
          <select name="topic" defaultValue={topic.id}>
            {all.map((t) => (
              <option key={t.id} value={t.id}>
                {t.id}. {t.title_en}
              </option>
            ))}
          </select>
        </label>
        <button className="secondary" style={{ alignSelf: 'end' }}>
          Open
        </button>
      </AutoSubmitForm>

      <section className="card stack">
        <div className="row between">
          <h2>
            {topic.id}. {topic.title_en}
          </h2>
          <Approval at={topic.approved_at} />
        </div>
        <p className="muted small">{topic.surah_range}</p>
        <form action={saveTopic} className="stack">
          <input type="hidden" name="id" value={topic.id} />
          <p className="muted small">
            Type or paste your notes (from Notion, Word or Google Docs), then use the toolbar: <strong>Title</strong>, <strong>Subtitle</strong>, bold, italic,
            highlight, lists, quotes and <strong>▶ Ayah</strong> play buttons. Arabic can be mixed in and reads right-to-left on its own line.
          </p>
          <RichTextEditor key={`ms-${topic.id}`} name="notes_ms" label="Notes (BM)" lang="ms" defaultValue={topic.notes_ms} startSurah={firstSurahIn(topic.surah_range) ?? 1} />
          <RichTextEditor key={`en-${topic.id}`} name="notes_en" label="Notes (EN)" lang="en" defaultValue={topic.notes_en} startSurah={firstSurahIn(topic.surah_range) ?? 1} />
          <SubmitButton pendingLabel="Saving…">Save notes</SubmitButton>
        </form>
      </section>

      <section className="card stack">
        <h2>Model audio</h2>
        <p className="muted small">Scroll the wheels to a surah, and pick one ayah or the whole surah. Press Listen to check it, then add it. Mishary Alafasy’s recitation is linked, not copied (SPEC Decision 5).</p>
        {topicAudio.map((a) => (
          <div key={a.id} className="stack-sm" style={{ borderTop: '1px solid var(--line)', paddingTop: 'var(--space-3)' }}>
            <div className="row between">
              <strong>{a.surah}</strong>
              <div className="row">
                <Approval at={a.approved_at} />
                <DeleteButton table="model_audio" id={a.id} />
              </div>
            </div>
            <audio controls preload="none" src={a.url} />
          </div>
        ))}
        <AudioAdder key={topic.id} topicId={topic.id} startSurah={firstSurahIn(topic.surah_range) ?? 1} />
      </section>

      <section className="card stack">
        <h2>Extra exercises</h2>
        <p className="muted small">Shown to a participant when a teacher marks this topic “Further practice”.</p>
        {topicExercises.map((e) => (
          <div key={e.id} className="stack-sm" style={{ borderTop: '1px solid var(--line)', paddingTop: 'var(--space-3)' }}>
            <div className="row between">
              <Approval at={e.approved_at} />
              <DeleteButton table="exercises" id={e.id} />
            </div>
            <p className="notes">BM: {e.body_ms}</p>
            <p className="notes muted">EN: {e.body_en}</p>
          </div>
        ))}
        <form action={addExercise} className="stack">
          <input type="hidden" name="topic_id" value={topic.id} />
          <div className="grid-2">
            <label>
              Exercise (BM)
              <textarea name="body_ms" rows={3} required />
            </label>
            <label>
              Exercise (EN)
              <textarea name="body_en" rows={3} required />
            </label>
          </div>
          <SubmitButton className="secondary" pendingLabel="Adding…">
            Add exercise
          </SubmitButton>
        </form>
      </section>
    </>
  )
}
