import { ChevronRight, FileAudio } from 'lucide-react'
import Link from 'next/link'
import { requireRole } from '@/lib/auth'

type Row = {
  id: string
  created_at: string
  profiles: { name: string; level: string }
  topics: { id: number; title_en: string; level: string }
}

// T2: recordings waiting for review, oldest first, filterable by level and topic.
export default async function Queue({ searchParams }: PageProps<'/teacher/queue'>) {
  const { supabase } = await requireRole('teacher', 'admin')
  const { level, topic } = (await searchParams) as { level?: string; topic?: string }
  let query = supabase
    .from('submissions')
    .select('id, created_at, profiles(name, level), topics!inner(id, title_en, level)')
    .eq('status', 'submitted')
    .order('created_at')
  if (level) query = query.eq('topics.level', level)
  if (topic) query = query.eq('topic_id', Number(topic))
  const [{ data }, { data: topics }] = await Promise.all([query, supabase.from('topics').select('id, title_en').order('id')])
  const rows = (data ?? []) as unknown as Row[]

  return (
    <>
      <div className="stack-sm">
        <h1>Recordings to review</h1>
        <p className="muted">Oldest first.</p>
      </div>
      <form className="card grid-2">
        <label>
          Level
          <select name="level" defaultValue={level ?? ''}>
            <option value="">All levels</option>
            <option value="basic">Basic</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>
        </label>
        <label>
          Topic
          <select name="topic" defaultValue={topic ?? ''}>
            <option value="">All topics</option>
            {topics?.map((t) => (
              <option key={t.id} value={t.id}>
                {t.id}. {t.title_en}
              </option>
            ))}
          </select>
        </label>
        <button className="secondary">Filter</button>
      </form>
      {rows.length === 0 && <p className="card soft">Nothing waiting. Alhamdulillah.</p>}
      {rows.map((r) => (
        <Link key={r.id} href={`/teacher/review/${r.id}`} className="card list-item">
          <span className="icon-circle" aria-hidden>
            <FileAudio size={24} />
          </span>
          <span className="grow">
            <strong>{r.profiles.name}</strong>
            <span>
              {r.topics.id}. {r.topics.title_en}
            </span>
            <span className="muted small">
              {r.topics.level} · {new Date(r.created_at).toLocaleString('en-MY')}
            </span>
          </span>
          <ChevronRight className="chev" aria-hidden />
        </Link>
      ))}
    </>
  )
}
