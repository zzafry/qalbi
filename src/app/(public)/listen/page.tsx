import { AppBar } from '@/components/public/app-bar'
import { AudioPlayer } from '@/components/public/audio-player'
import { getStrings } from '@/lib/i18n'
import { getPublicAudio } from '@/server/data/content'
import { BackLink } from '@/components/ui/back-link'

// SPEC U3: model audio grouped by topic.
export default async function ListenPage() {
  const [topics, { t, lang }] = await Promise.all([getPublicAudio(), getStrings()])
  return (
    <>
      <AppBar />
      <main className="page stack projector">
        <BackLink href="/" label={t.home} />
        <h1>{t.listen}</h1>
        <p className="lead muted">{t.listenHint}</p>
        {topics.length === 0 && <p className="lead muted">{t.contentComingSoon}</p>}
        {topics.map((topic) => (
          <section key={topic.id} className={`card stack level-${topic.level}`}>
            <h2>{lang === 'en' ? topic.titleEn : topic.titleMs}</h2>
            {topic.audio.map((audio) => (
              <div key={audio.id} className="stack-sm">
                <strong>{audio.title}</strong>
                <AudioPlayer src={audio.url} label={audio.title} t={t} />
              </div>
            ))}
          </section>
        ))}
      </main>
    </>
  )
}
