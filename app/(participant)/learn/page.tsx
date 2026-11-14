import { BookOpen, ChevronRight, Lock } from 'lucide-react'
import Link from 'next/link'
import { requireRole } from '@/lib/auth'
import { getStrings } from '@/lib/i18n'
import { isUnlocked, type Level } from '@/lib/progression'

type Topic = { id: number; level: Level; title_ms: string; title_en: string; surah_range: string }

// P3: approved topics; those above the participant's level are shown locked.
export default async function Learn() {
  const { supabase, profile } = await requireRole('participant')
  const { lang, t } = await getStrings()
  const { data } = await supabase.from('topics').select('id, level, title_ms, title_en, surah_range').order('id')
  const topics = (data ?? []) as Topic[]
  const levels = (['basic', 'intermediate', 'advanced'] as const).filter((l) => topics.some((topic) => topic.level === l))
  return (
    <>
      <div className="stack-sm">
        <h1>{t.homeLearn}</h1>
        <p className="muted">{t.learnIntro}</p>
      </div>
      {topics.length === 0 && <p className="card">{t.nothingYet}</p>}
      {levels.map((level) => (
        <section key={level} className="stack">
          <h2 className="section-title">{t[`level_${level}`]}</h2>
          {topics
            .filter((topic) => topic.level === level)
            .map((topic) =>
              isUnlocked(topic.level, profile.level) ? (
                <Link key={topic.id} href={`/learn/${topic.id}`} className="card list-item">
                  <span className="icon-circle" aria-hidden>
                    <BookOpen size={26} />
                  </span>
                  <span className="grow">
                    <strong>{topic[`title_${lang}`]}</strong>
                    <span className="muted small">{topic.surah_range}</span>
                  </span>
                  <ChevronRight className="chev" aria-hidden />
                </Link>
              ) : (
                <div key={topic.id} className="card list-item locked">
                  <span className="icon-circle grey" aria-hidden>
                    <Lock size={24} />
                  </span>
                  <span className="grow">
                    <strong>{topic[`title_${lang}`]}</strong>
                    <span className="small">{t.locked}</span>
                  </span>
                </div>
              ),
            )}
        </section>
      ))}
    </>
  )
}
