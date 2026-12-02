import Link from 'next/link'
import { AppBar } from '@/components/public/app-bar'
import { getStrings } from '@/lib/i18n'
import { LEVELS } from '@/lib/progress'
import { getPublicTopics } from '@/server/data/content'

const LEVEL_LABELS = { basic: 'levelBasic', intermediate: 'levelIntermediate', advanced: 'levelAdvanced' } as const

// SPEC U2: approved topics by level. Nothing is locked.
export default async function LearnPage() {
  const [topics, { t, lang }] = await Promise.all([getPublicTopics(), getStrings()])
  return (
    <>
      <AppBar />
      <main className="page stack">
        <h1>{t.learn}</h1>
        {topics.length === 0 && <p className="lead muted">{t.contentComingSoon}</p>}
        {LEVELS.map((level) => {
          const inLevel = topics.filter((topic) => topic.level === level)
          if (inLevel.length === 0) return null
          return (
            <section key={level} className="stack-sm">
              <h2>{t[LEVEL_LABELS[level]]}</h2>
              {inLevel.map((topic) => (
                <Link key={topic.id} className={`card list-item level-${level}`} href={`/learn/${topic.id}`}>
                  <span className="grow">
                    <strong>{lang === 'en' ? topic.titleEn : topic.titleMs}</strong>
                    {topic.surahRange && <span className="muted small">{topic.surahRange}</span>}
                  </span>
                </Link>
              ))}
            </section>
          )
        })}
      </main>
    </>
  )
}
