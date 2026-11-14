import { Dumbbell } from 'lucide-react'
import { requireRole } from '@/lib/auth'
import { getStrings } from '@/lib/i18n'
import { furtherPracticeTopicIds } from '@/lib/participant'
import { BackHome } from '../BackHome'

// P7: approved exercises for topics a teacher marked "Further practice".
export default async function Exercises() {
  const { supabase } = await requireRole('participant')
  const { lang, t } = await getStrings()
  const topicIds = await furtherPracticeTopicIds(supabase)
  const { data } = topicIds.length
    ? await supabase.from('exercises').select('id, body_ms, body_en, topics(title_ms, title_en)').in('topic_id', topicIds).order('id')
    : { data: [] }
  const exercises = (data ?? []) as unknown as { id: number; body_ms: string; body_en: string; topics: { title_ms: string; title_en: string } | null }[]
  return (
    <>
      <BackHome />
      <div className="stack-sm">
        <h1>{t.exercisesTitle}</h1>
        <p className="muted">{t.exercisesIntro}</p>
      </div>
      {exercises.length === 0 && <p className="card">{t.exercisesNone}</p>}
      {exercises.map((e) => (
        <article key={e.id} className="card stack-sm">
          <div className="row">
            <span className="icon-circle" aria-hidden>
              <Dumbbell size={24} />
            </span>
            <strong>{e.topics?.[`title_${lang}`]}</strong>
          </div>
          <p className="notes lead">{e[`body_${lang}`]}</p>
        </article>
      ))}
    </>
  )
}
