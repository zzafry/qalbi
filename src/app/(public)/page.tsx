import { BookOpenText, Gamepad2, LogIn } from 'lucide-react'
import Link from 'next/link'
import { AppBar } from '@/components/public/app-bar'
import { getStrings } from '@/lib/i18n'
import { HowItWorks } from '@/components/public/how-it-works'

// SPEC U1: projected to the children, so few words, big pictures and two big ways in.
export default async function Home() {
  const { t } = await getStrings()
  return (
    <>
      <AppBar />
      <main className="page stack projector home">
        <div className="hero stack-sm">
          <h1>{t.appName}</h1>
          <p className="lead">{t.homeIntro}</p>
        </div>

        <HowItWorks t={t} />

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
