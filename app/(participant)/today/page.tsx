import { Check, Target } from 'lucide-react'
import { SubmitButton } from '@/components/SubmitButton'
import { requireRole } from '@/lib/auth'
import { getStrings } from '@/lib/i18n'
import { myDate, myDaysAgo } from '@/lib/participant'
import { logPractice, undoPractice } from './actions'

export default async function Today() {
  const { supabase } = await requireRole('participant')
  const { lang, t } = await getStrings()
  const today = myDate()
  const days = Array.from({ length: 7 }, (_, i) => myDaysAgo(6 - i))
  const [target, log] = await Promise.all([
    supabase.from('settings').select('value').eq('key', `daily_target_${lang}`).maybeSingle(),
    supabase.from('practice_log').select('date').gte('date', days[0]),
  ])
  const done = new Set((log.data ?? []).map((r) => r.date))
  const todayCount = (log.data ?? []).filter((r) => r.date === today).length
  const weekday = new Intl.DateTimeFormat(lang === 'ms' ? 'ms-MY' : 'en-MY', { weekday: 'short', timeZone: 'UTC' })

  return (
    <>
      <h1>{t.todayTitle}</h1>
      <section className="card gold stack">
        <span className="icon-circle" aria-hidden>
          <Target size={28} />
        </span>
        <p className="lead">{target.data?.value ?? t.nothingYet}</p>
      </section>

      <form action={logPractice}>
        <SubmitButton className="big" pendingLabel={t.pleaseWait}>
          <Check size={28} aria-hidden /> {todayCount ? t.practiseAgain : t.practised}
        </SubmitButton>
      </form>
      {todayCount > 0 && (
        <div className="card soft stack-sm" role="status">
          <p className="success lead">{t.practisedDone}</p>
          <p>
            <strong>{todayCount}</strong> {t.timesToday}
          </p>
          <form action={undoPractice}>
            <SubmitButton className="link" pendingLabel={t.pleaseWait}>
              {t.undoPractice}
            </SubmitButton>
          </form>
        </div>
      )}

      <section className="stack">
        <h2>{t.thisWeek}</h2>
        <ol className="week" style={{ listStyle: 'none', padding: 0, margin: 0 }}>
          {days.map((d) => (
            <li key={d} className={`day ${done.has(d) ? 'done' : ''} ${d === today ? 'today' : ''}`}>
              <span className="dot">{done.has(d) && <Check size={20} aria-hidden />}</span>
              {weekday.format(new Date(`${d}T00:00:00Z`))}
              <span className="visually-hidden">, {done.has(d) ? t.dayDone : t.dayNotDone}</span>
            </li>
          ))}
        </ol>
      </section>
    </>
  )
}
