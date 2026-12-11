import { Check, Minus } from 'lucide-react'
import { StaffNav } from '@/components/staff/staff-nav'
import { PrintButton } from '@/components/ui/print-button'
import { getStrings } from '@/lib/i18n'
import { ACTIVITY_LABELS, LEVEL_LABELS } from '@/lib/progress'
import { buildReport, COMPLETION_TARGET, PROFICIENT_TARGET } from '@/lib/reports'
import type { Strings } from '@/lib/strings'
import { listLogbook } from '@/server/data/logbook'
import { getReportArchive } from '@/server/data/privacy'
import { getReportChildren } from '@/server/data/reports'
import { BackLink } from '@/components/ui/back-link'

const pct = (share: number | null) => (share === null ? '–' : `${Math.round(share * 100)}%`)

function Target({ met, label, t }: { met: boolean; label: string; t: Strings }) {
  return (
    <span className={met ? 'badge' : 'badge gold'}>
      {met ? <Check size={14} aria-hidden /> : <Minus size={14} aria-hidden />}
      {t.target}: {label} · {met ? t.targetMet : t.targetNotMet}
    </span>
  )
}

// SPEC A4: every number in "Success Criteria" (proposal §3.2), printable, with a per-child CSV.
export default async function ReportsPage() {
  const [children, archive, logbook, { t, lang }] = await Promise.all([
    getReportChildren(),
    getReportArchive(),
    listLogbook(),
    getStrings(),
  ])
  // After the retention delete, the anonymous numbers saved at that moment stand in for the live ones.
  const archived = children.length === 0 && archive
  const report = archived ? archive.report : buildReport(children)
  const intro = report.activities.find((a) => a.activity === 'qalbi_intro')?.count ?? 0
  return (
    <main className="page stack">
      <div className="no-print stack">
        <StaffNav t={t} isAdmin />
        <BackLink href="/admin" label={t.committee} />
      </div>
      <h1>{t.reports}</h1>
      {archived && (
        <p className="badge grey">
          {t.archivedReport}: {archive.archivedOn}
        </p>
      )}
      <div className="row no-print">
        <PrintButton label={t.print} />
        <a className="button secondary pill" href="/admin/reports/csv" download>
          {t.downloadCsv}
        </a>
      </div>

      <section className="card stack-sm">
        <h2>1. {t.kpiConsent}</h2>
        <p>
          <strong>{report.registered}</strong> {t.kpiConsentText}
        </p>
      </section>

      <section className="card stack-sm">
        <h2>2. {t.kpiCompletion}</h2>
        <p>
          <strong>{report.completed}</strong> {t.kpiCompletionText}
        </p>
        <Target met={report.completed >= COMPLETION_TARGET} label={`≥ ${COMPLETION_TARGET}`} t={t} />
      </section>

      <section className="card stack-sm">
        <h2>3. {t.kpiAssessment}</h2>
        <p>
          <strong>{report.assessments.both}</strong> / {report.attended} {t.kpiAssessmentText} ({t.ofAttended})
        </p>
        <p>
          {t.averageScore}: {t.preScore} <strong>{pct(report.assessments.averagePre)}</strong> → {t.postScore}{' '}
          <strong>{pct(report.assessments.averagePost)}</strong> · {report.assessments.improved} {t.improved}
        </p>
      </section>

      <section className="card stack-sm">
        <h2>4. {t.kpiProgress}</h2>
        <p className="muted small">{t.kpiProgressText}</p>
        {report.levels.map((level) => (
          <div key={level.level} className={`passport-level level-${level.level} stack-sm`}>
            <strong>{t[LEVEL_LABELS[level.level]]}</strong>
            {level.share === null ? (
              <span className="muted">{t.noDecisions}</span>
            ) : (
              <>
                <span>
                  {pct(level.share)} ({level.unaided} / {level.decided})
                </span>
                <Target met={level.share >= PROFICIENT_TARGET} label={`≥ ${pct(PROFICIENT_TARGET)}`} t={t} />
              </>
            )}
          </div>
        ))}
      </section>

      <section className="card stack-sm">
        <h2>5. {t.kpiParticipation}</h2>
        <ul>
          {report.activities
            .filter((a) => a.activity !== 'qalbi_intro')
            .map((a) => (
              <li key={a.activity}>
                {t[ACTIVITY_LABELS[a.activity]]}: <strong>{a.count}</strong>
              </li>
            ))}
        </ul>
      </section>

      <section className="card stack-sm">
        <h2>6. {t.kpiDigital}</h2>
        <p>
          <strong>{intro}</strong> / {report.attended} ({t.ofAttended})
        </p>
      </section>

      <section className="card stack-sm">
        <h2>7. {t.kpiFeedback}</h2>
        <p>
          <strong>{report.feedback.given}</strong> / {report.attended} {t.kpiFeedbackText}
        </p>
        <ul>
          {report.feedback.averages.map(({ question, average }) => (
            <li key={question}>
              {question in t ? t[question as keyof Strings] : question}: {average?.toFixed(1) ?? '–'}{' '}
              <span className="muted small">{t.averageAnswer}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="card stack-sm">
        <h2>8. {t.kpiLogbook}</h2>
        {(['teaching1', 'teaching2', 'teaching3'] as const).map((session) => {
          const topics = [
            ...new Set(
              logbook
                .filter((e) => e.session === session)
                .flatMap((e) => e.topics.map((x) => (lang === 'en' ? x.titleEn : x.titleMs))),
            ),
          ]
          return (
            <p key={session}>
              <strong>{t[session]}:</strong> {topics.length ? topics.join(', ') : t.notYet}
            </p>
          )
        })}
      </section>
    </main>
  )
}
