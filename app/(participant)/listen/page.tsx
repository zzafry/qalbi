import { Music } from 'lucide-react'
import { AudioPlayer } from '@/components/AudioPlayer'
import { requireRole } from '@/lib/auth'
import { getStrings } from '@/lib/i18n'
import { isUnlocked, type Level } from '@/lib/progression'

type Audio = {
  id: number
  surah: string
  reciter: string
  url: string
  topics: { id: number; level: Level; title_ms: string; title_en: string } | null
}

// P4: approved model audio for open topics, grouped by topic.
export default async function Listen() {
  const { supabase, profile } = await requireRole('participant')
  const { lang, t } = await getStrings()
  const { data } = await supabase
    .from('model_audio')
    .select('id, surah, reciter, url, topics(id, level, title_ms, title_en)')
    .order('topic_id')
    .order('id')
  // topics is null when the topic itself isn't approved yet (RLS)
  const audio = ((data ?? []) as unknown as Audio[]).filter((a) => a.topics && isUnlocked(a.topics.level, profile.level))
  const topics = [...new Map(audio.map((a) => [a.topics!.id, a.topics!])).values()]
  return (
    <>
      <div className="stack-sm">
        <h1>{t.homeListen}</h1>
        <p className="muted">{t.listenIntro}</p>
      </div>
      {topics.length === 0 && <p className="card">{t.nothingYet}</p>}
      {topics.map((topic) => (
        <section key={topic.id} className="stack">
          <h2 className="section-title">{topic[`title_${lang}`]}</h2>
          {audio
            .filter((a) => a.topics!.id === topic.id)
            .map((a) => (
              <div key={a.id} className="card stack-sm">
                <div className="list-item" style={{ minHeight: 0 }}>
                  <span className="icon-circle gold" aria-hidden>
                    <Music size={24} />
                  </span>
                  <span className="grow">
                    <strong>{a.surah}</strong>
                    <span className="muted small">{a.reciter}</span>
                  </span>
                </div>
                <AudioPlayer src={a.url} label={a.surah} t={{ play: t.play, pause: t.pause, replay: t.replay }} />
              </div>
            ))}
        </section>
      ))}
    </>
  )
}
