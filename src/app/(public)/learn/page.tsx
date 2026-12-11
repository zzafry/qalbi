import { ChevronRight } from 'lucide-react'
import Link from 'next/link'
import { AppBar } from '@/components/public/app-bar'
import { getStrings } from '@/lib/i18n'
import { LEVEL_LABELS, LEVELS } from '@/lib/progress'
import { getPublicTopics } from '@/server/data/content'
import { BackLink } from '@/components/ui/back-link'

// SPEC U2: topics by level. Nothing is locked.
export default async function LearnPage() {
  const [topics, { t, lang }] = await Promise.all([getPublicTopics(), getStrings()])
  const levels = LEVELS.map((level) => ({ level, inLevel: topics.filter((topic) => topic.level === level) })).filter(
    ({ inLevel }) => inLevel.length > 0,
  )
  return (
    <>
      <AppBar />
      <main className="page stack">
        <BackLink href="/" label={t.home} />
        <header className="learn-hero">
          <span className="learn-hero-ar" lang="ar" dir="rtl" aria-hidden="true">
            تَجْوِيد
          </span>
          <h1>{t.learn}</h1>
          {topics.length === 0 ? (
            <p className="lead muted">{t.contentComingSoon}</p>
          ) : (
            <>
              <p className="lead muted">{t.learnLead}</p>
              <p className="learn-stats">
                <span className="badge gold">
                  {topics.length} {t.topicsWord}
                </span>
                <span className="badge">
                  {levels.length} {t.levelsWord}
                </span>
              </p>
            </>
          )}
        </header>
        {levels.map(({ level, inLevel }, i) => {
          // The level header shows the surah range its first topic has; a card shows only a different one.
          const range = inLevel[0].surahRange
          return (
            <section key={level} className={`stack-sm level-${level}`}>
              <div className="learn-level-head">
                <span className="learn-level-num" aria-hidden="true">
                  {i + 1}
                </span>
                <span className="grow">
                  <h2>{t[LEVEL_LABELS[level]]}</h2>
                  {range && <span className="muted small">{range}</span>}
                </span>
                <span className={`badge level-${level}`}>
                  {inLevel.length} {t.topicsWord}
                </span>
              </div>
              <div className="learn-grid">
                {inLevel.map((topic, n) => (
                  <Link key={topic.id} className={`card topic-card level-${level}`} href={`/learn/${topic.id}`}>
                    <span className="topic-num" aria-hidden="true">
                      {n + 1}
                    </span>
                    <span className="grow">
                      <strong>{lang === 'en' ? topic.titleEn : topic.titleMs}</strong>
                      {topic.surahRange && topic.surahRange !== range && (
                        <span className="muted small">{topic.surahRange}</span>
                      )}
                    </span>
                    {topic.titleAr && (
                      <span className="topic-ar" lang="ar" dir="rtl">
                        {topic.titleAr}
                      </span>
                    )}
                    <ChevronRight className="chev" size={20} aria-hidden="true" />
                  </Link>
                ))}
              </div>
            </section>
          )
        })}
      </main>
    </>
  )
}
