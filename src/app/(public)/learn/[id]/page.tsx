import { ChevronLeft, ChevronRight } from 'lucide-react'
import Link from 'next/link'
import { Suspense } from 'react'
import { notFound } from 'next/navigation'
import { AppBar } from '@/components/public/app-bar'
import { AudioPlayer } from '@/components/public/audio-player'
import { AyahText, AyahTextSkeleton } from '@/components/public/ayah-text'
import { Notes } from '@/components/public/notes'
import { SURAH_PREVIEW } from '@/lib/ayah-text'
import { getStrings } from '@/lib/i18n'
import { LEVEL_LABELS } from '@/lib/progress'
import { notesAreEmpty } from '@/lib/notes'
import { idSchema } from '@/lib/validation/children'
import { getPublicTopic, getPublicTopics } from '@/server/data/content'

// One topic, sized for projecting during a teaching session. English notes fall back to Malay.
export default async function TopicPage({ params }: PageProps<'/learn/[id]'>) {
  const id = idSchema.safeParse((await params).id)
  if (!id.success) notFound()
  const [topic, topics, { t, lang }] = await Promise.all([getPublicTopic(id.data), getPublicTopics(), getStrings()])
  if (!topic) notFound()
  // Previous and next in teaching order (level, then position), across levels.
  const at = topics.findIndex((x) => x.id === topic.id)
  const [previous, next] = [topics[at - 1], topics[at + 1]]
  const title = (x: { titleMs: string; titleEn: string }) => (lang === 'en' ? x.titleEn : x.titleMs)
  const notes = lang === 'en' && !notesAreEmpty(topic.notesEn) ? topic.notesEn : topic.notesMs
  return (
    <>
      <AppBar />
      <main className="page stack projector">
        <Link className="back" href="/learn">
          ← {t.backToLearn}
        </Link>
        <div className="stack-sm">
          <span className={`badge level-${topic.level}`}>{t[LEVEL_LABELS[topic.level]]}</span>
          <h1>{lang === 'en' ? topic.titleEn : topic.titleMs}</h1>
          {topic.surahRange && <p className="lead muted">{topic.surahRange}</p>}
        </div>
        <Notes value={notes} />
        {topic.audio.length > 0 && (
          <section className="stack">
            <h2>{t.modelAudio}</h2>
            {topic.audio.map((audio) => (
              <div key={audio.id} className="stack-sm">
                <strong>{audio.title}</strong>
                {audio.surah && (
                  <Suspense fallback={<AyahTextSkeleton lines={audio.ayah ? 1 : SURAH_PREVIEW} />}>
                    <AyahText surah={audio.surah} ayah={audio.ayah} showAll={t.showAllAyahs} />
                  </Suspense>
                )}
                <AudioPlayer src={audio.url} label={audio.title} t={t} />
              </div>
            ))}
          </section>
        )}
        <nav className="topic-nav no-print" aria-label={t.learn}>
          {previous && (
            <Link href={`/learn/${previous.id}`} rel="prev">
              <ChevronLeft aria-hidden />
              <span>
                <small>{t.previousCard}</small>
                <strong>{title(previous)}</strong>
              </span>
            </Link>
          )}
          {next && (
            <Link className="next" href={`/learn/${next.id}`} rel="next">
              <span>
                <small>{t.nextCard}</small>
                <strong>{title(next)}</strong>
              </span>
              <ChevronRight aria-hidden />
            </Link>
          )}
        </nav>
      </main>
    </>
  )
}
