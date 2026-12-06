import { BookOpenText, Headphones, LogIn } from 'lucide-react'
import Link from 'next/link'
import { AppBar } from '@/components/public/app-bar'
import { getStrings } from '@/lib/i18n'

// SPEC U1: big Learn and Listen buttons, readable from the back of the room on a projector.
export default async function Home() {
  const { t } = await getStrings()
  return (
    <>
      <AppBar />
      <main className="page stack">
        <div className="hero stack-sm">
          <h1>{t.appName}</h1>
          <p className="lead">{t.tagline}</p>
        </div>
        <div className="tiles">
          <Link className="tile level-basic" href="/learn">
            <span className="icon-circle" aria-hidden>
              <BookOpenText size={30} />
            </span>
            <span className="stack-sm">
              {t.learn}
              <span className="muted small">{t.learnHint}</span>
            </span>
          </Link>
          <Link className="tile level-intermediate" href="/listen">
            <span className="icon-circle" aria-hidden>
              <Headphones size={30} />
            </span>
            <span className="stack-sm">
              {t.listen}
              <span className="muted small">{t.listenHint}</span>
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
