import { Check, Minus } from 'lucide-react'
import { ACTIVITIES, ACTIVITY_LABELS, DECISION_LABELS, LEVEL_LABELS, LEVELS } from '@/lib/progress'
import type { Strings } from '@/lib/strings'
import type { Passport } from '@/server/data/passports'

// One child's passport (SPEC A3, U5). On paper it carries the QR code; online it doesn't need one.
export function PassportCard({ passport, qrSvg, t }: { passport: Passport; qrSvg?: string; t: Strings }) {
  const score = (s: Passport['pre']) => (s ? `${s.score} / ${s.max}` : t.notYet)
  return (
    <article className="passport card stack">
      <header className="stack-sm">
        <span className="muted small">{t.programmeName}</span>
        <h1>{t.learningPassport}</h1>
        <p className="lead">
          <strong>{passport.name}</strong>
          {passport.group && <span className="muted"> · {passport.group}</span>}
        </p>
      </header>

      <dl className="passport-facts">
        <dt>{t.attendance}</dt>
        <dd>{passport.present === null ? t.notMarked : passport.present ? t.present : t.absent}</dd>
        <dt>{t.preScore}</dt>
        <dd>{score(passport.pre)}</dd>
        <dt>{t.postScore}</dt>
        <dd>{score(passport.post)}</dd>
        <dt>{t.feedback}</dt>
        <dd>{passport.feedbackGiven ? t.feedbackGiven : t.notYet}</dd>
      </dl>

      <section className="stack-sm">
        <h2>{t.activities}</h2>
        <ul className="passport-ticks">
          {ACTIVITIES.map((activity) => {
            const done = passport.activities.includes(activity)
            return (
              <li key={activity}>
                {done ? <Check size={18} aria-hidden /> : <Minus size={18} aria-hidden />}
                {t[ACTIVITY_LABELS[activity]]}
                <span className="visually-hidden">: {done ? t.done : t.notDone}</span>
              </li>
            )
          })}
        </ul>
      </section>

      <section className="stack-sm">
        <h2>{t.decisions}</h2>
        {LEVELS.map((level) => {
          const decision = passport.decisions.find((d) => d.level === level)
          return (
            <div key={level} className={`passport-level level-${level}`}>
              <strong>{t[LEVEL_LABELS[level]]}</strong>: {decision ? t[DECISION_LABELS[decision.decision]] : t.notYet}
              {decision?.feedback && <p className="muted small">{decision.feedback}</p>}
            </div>
          )
        })}
      </section>

      {qrSvg && (
        <footer className="passport-qr">
          {/* The SVG is generated on the server by the qrcode library from our own URL. */}
          <div dangerouslySetInnerHTML={{ __html: qrSvg }} />
          <span className="small">{t.scanToView}</span>
        </footer>
      )}
    </article>
  )
}
