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
import { getPublicTopic } from '@/server/data/content'

// One topic, sized for projecting during a teaching session. English notes fall back to Malay.
export default async function TopicPage({ params }: PageProps<'/learn/[id]'>) {
  const id = idSchema.safeParse((await params).id)
  if (!id.success) notFound()
  const [topic, { t, lang }] = await Promise.all([getPublicTopic(id.data), getStrings()])
  if (!topic) notFound()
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
      </main>
    </>
  )
}
