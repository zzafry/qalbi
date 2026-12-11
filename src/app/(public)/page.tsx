import { BookOpenText, Gamepad2, Headphones, LogIn, type LucideIcon } from 'lucide-react'
import Link from 'next/link'
import { AppBar } from '@/components/public/app-bar'
import { getStrings } from '@/lib/i18n'
import type { Strings } from '@/lib/strings'

// How to use Qalbi, in the day's rhythm: learn, play, then listen and recite together.
const STEPS: { href: string; icon: LucideIcon; tone: string; title: keyof Strings; text: keyof Strings }[] = [
  { href: '/learn', icon: BookOpenText, tone: 'level-basic', title: 'stepLearn', text: 'stepLearnText' },
  { href: '/play', icon: Gamepad2, tone: 'level-intermediate', title: 'stepPlay', text: 'stepPlayText' },
  { href: '/listen', icon: Headphones, tone: 'level-advanced', title: 'stepListen', text: 'stepListenText' },
]

// SPEC U1: projected to the children, so few words, big pictures and two big ways in.
export default async function Home() {
  const { t } = await getStrings()
  return (
    <>
      <AppBar />
      <main className="page stack projector">
        <div className="hero stack-sm">
          <h1>{t.appName}</h1>
          <p className="lead">{t.homeIntro}</p>
        </div>

        <section className="stack-sm" aria-labelledby="how-to-use">
          <h2 id="how-to-use">{t.howToUse}</h2>
          <ol className="how-steps">
            {STEPS.map(({ href, icon: Icon, tone, title, text }, i) => (
              <li key={href}>
                <Link className={`step ${tone}`} href={href}>
                  <span className="step-art" aria-hidden>
                    <Icon size={48} />
                    <span className="step-number">{i + 1}</span>
                  </span>
                  <strong>{t[title]}</strong>
                  <span className="muted small">{t[text]}</span>
                </Link>
              </li>
            ))}
          </ol>
        </section>

        <div className="tiles">
          <Link className="tile level-basic" href="/learn">
            <span className="icon-circle" aria-hidden>
              <BookOpenText size={30} />
            </span>
            <span className="stack-sm">
              {t.teachingSessions}
              <span className="muted small">{t.teachingSessionsHint}</span>
            </span>
          </Link>
          <Link className="tile level-intermediate" href="/play">
            <span className="icon-circle" aria-hidden>
              <Gamepad2 size={30} />
            </span>
            <span className="stack-sm">
              {t.activities}
              <span className="muted small">{t.activitiesHint}</span>
            </span>
          </Link>
        </div>

        {/* Quiet on purpose: this page is projected to the children. Facilitators only need to find it. */}
        <footer className="no-print center">
          <Link className="staff-login-link" href="/login">
            <LogIn size={18} aria-hidden /> {t.staffLogin}
          </Link>
        </footer>
      </main>
    </>
  )
}
