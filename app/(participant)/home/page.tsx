import { BookOpen, CalendarCheck, ChevronRight, Dumbbell, Headphones, IdCard, Mic } from 'lucide-react'
import Link from 'next/link'
import { requireRole } from '@/lib/auth'
import { getStrings } from '@/lib/i18n'
import { furtherPracticeTopicIds } from '@/lib/participant'
import { InstallGuide } from './InstallGuide'

// P2: big labelled tiles; Today's target first because it is the daily habit.
export default async function Home() {
  const { supabase, profile } = await requireRole('participant')
  const { t } = await getStrings()
  const extra = await furtherPracticeTopicIds(supabase)
  const tiles = [
    ['/learn', BookOpen, t.homeLearn],
    ['/listen', Headphones, t.homeListen],
    ['/submit', Mic, t.homeSubmit],
    ['/passport', IdCard, t.homePassport],
  ] as const
  return (
    <>
      <section className="hero stack-sm">
        <p>{t.greeting},</p>
        <h1>{profile.name}</h1>
        <span className="badge">
          {t.yourLevel}: {t[`level_${profile.level}`]}
        </span>
      </section>

      <h2>{t.homeQuestion}</h2>
      <nav className="tiles">
        <Link href="/today" className="tile wide">
          <span className="icon-circle" aria-hidden>
            <CalendarCheck size={28} />
          </span>
          <span style={{ flex: 1 }}>{t.homeToday}</span>
          <ChevronRight className="chev" aria-hidden />
        </Link>
        {tiles.map(([href, Icon, label]) => (
          <Link key={href} href={href} className="tile">
            <span className="icon-circle" aria-hidden>
              <Icon size={28} />
            </span>
            {label}
          </Link>
        ))}
        {extra.length > 0 && (
          <Link href="/exercises" className="tile wide">
            <span className="icon-circle" aria-hidden>
              <Dumbbell size={28} />
            </span>
            <span style={{ flex: 1 }}>{t.homeExercises}</span>
            <span className="badge gold">{extra.length}</span>
          </Link>
        )}
      </nav>

      <InstallGuide t={t} />
    </>
  )
}
