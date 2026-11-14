import { Download } from 'lucide-react'
import { requireRole } from '@/lib/auth'
import { kpis, loadReportInput } from '@/lib/reports'
import { SESSION_LABEL } from '@/lib/sessions'

const show = (p: number | null) => (p === null ? '—' : `${p}%`)

// A3: KPI evidence mapped to proposal §3.2. Print with the Print button, or download CSV.
export default async function Reports() {
  const { supabase } = await requireRole('admin')
  const k = kpis(await loadReportInput(supabase))
  return (
    <>
      <div className="row between">
        <div className="stack-sm">
          <h1>Reports</h1>
          <p className="muted">
            {k.total} participants · generated {new Date().toLocaleDateString('en-MY', { day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>
        <div className="row no-print">
          <a className="button secondary" href="/admin/reports/csv?kind=participants">
            <Download size={20} aria-hidden /> Participants CSV
          </a>
          <a className="button secondary" href="/admin/reports/csv?kind=graduates">
            <Download size={20} aria-hidden /> Graduation CSV
          </a>
        </div>
      </div>

      <section className="stack">
        <h2>Checkpoints passed without extra guidance</h2>
        <p className="muted small">Target ≥ 70%. Counts Proficient checkpoint decisions where “needed extra guidance” was not ticked, out of everyone assessed at that checkpoint.</p>
        <div className="stats">
          {k.checkpoints.map((c) => (
            <div key={c.level} className={`stat ${c.percent === null ? '' : c.percent >= 70 ? 'good' : 'warn'}`}>
              <strong>{show(c.percent)}</strong>
              {c.level} · {c.passedUnaided}/{c.assessed}
            </div>
          ))}
        </div>
      </section>

      <section className="stack">
        <h2>Day 1</h2>
        <div className="stats">
          <div className="stat">
            <strong>{k.baseline.day1}</strong> attended Day 1
          </div>
          <div className={`stat ${k.baseline.percent === 100 ? 'good' : 'warn'}`}>
            <strong>{show(k.baseline.percent)}</strong> baseline recorded ({k.baseline.done}/{k.baseline.day1})
          </div>
        </div>
      </section>

      <section className="stack">
        <h2>Independent use (SBL)</h2>
        <div className="stats">
          {k.independent.map((s) => (
            <div key={s.sbl} className="stat">
              <strong>{show(s.percent)}</strong>
              SBL {s.sbl} · {s.independent}/{s.recorded} recorded ({show(k.total ? Math.round((s.recorded * 100) / k.total) : null)} of participants)
            </div>
          ))}
        </div>
      </section>

      <section className="stack">
        <h2>Attendance</h2>
        <div className="table-wrap">
          <table>
            <tbody>
              {k.attendanceBySession.map((s) => (
                <tr key={s.session}>
                  <td>{SESSION_LABEL[s.session]}</td>
                  <td>
                    <strong>{s.present}</strong> / {k.total}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="stack">
        <h2>Feedback form</h2>
        <div className="stats">
          <div className="stat">
            <strong>{show(k.feedback.percent)}</strong> of graduates completed it ({k.feedback.completed}/{k.feedback.eligible})
          </div>
        </div>
      </section>

      <section className="stack">
        <h2>Graduation list ({k.graduates.length})</h2>
        {k.graduates.length === 0 ? (
          <p className="muted">No graduates yet.</p>
        ) : (
          <ol className="card" style={{ paddingLeft: '2.5em' }}>
            {k.graduates.map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ol>
        )}
      </section>
    </>
  )
}
