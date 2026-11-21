import { ChevronRight, FileAudio } from 'lucide-react'
import Link from 'next/link'
import { requireRole } from '@/lib/auth'
import { getChecklists } from '@/lib/checkpoint'
import { myDaysAgo } from '@/lib/participant'
import { type Level, LEVEL_LABEL } from '@/lib/progression'

// T1 + T4: what needs attention, and each participant's checkpoint checklist and practice ticks (P5).
export default async function TeacherDashboard() {
  const { supabase, profile } = await requireRole('teacher', 'admin')
  const weekAgo = myDaysAgo(6)
  const [pending, { data }, practice] = await Promise.all([
    supabase.from('submissions').select('id', { count: 'exact', head: true }).eq('status', 'submitted'),
    supabase.from('profiles').select('id, name, level').eq('role', 'participant').order('name'),
    supabase.from('practice_log').select('participant_id').gte('date', weekAgo),
  ])
  const participants = (data ?? []) as { id: string; name: string; level: Level }[]
  const checklists = await getChecklists(supabase, participants)
  const ready = participants.filter((p) => p.level !== 'graduated' && checklists.get(p.id)?.complete)
  const ticks = (id: string) => (practice.data ?? []).filter((r) => r.participant_id === id).length
  const tick = (ok?: boolean) => <span className={`badge ${ok ? '' : 'grey'}`}>{ok ? '✓ Done' : '✗ Not yet'}</span>

  return (
    <>
      <div className="stack-sm">
        <h1>Assalamualaikum, {profile.name}</h1>
        <p className="muted">Here is what needs your attention.</p>
      </div>
      <div className="stats">
        <div className={`stat ${pending.count ? 'warn' : ''}`}>
          <strong>{pending.count ?? 0}</strong> recordings to review
        </div>
        <div className={`stat ${ready.length ? 'good' : ''}`}>
          <strong>{ready.length}</strong> ready for a checkpoint decision
        </div>
        <div className="stat">
          <strong>{participants.length}</strong> participants
        </div>
      </div>
      {(pending.count ?? 0) > 0 && (
        <Link href="/teacher/queue" className="card list-item">
          <span className="icon-circle gold" aria-hidden>
            <FileAudio size={26} />
          </span>
          <span className="grow">
            <strong>Review recordings</strong>
            <span className="muted small">{pending.count} waiting</span>
          </span>
          <ChevronRight className="chev" aria-hidden />
        </Link>
      )}

      <section className="stack">
        <h2>Checkpoint checklist</h2>
        <p className="muted small">For each participant’s current level: a recording sent, and a live (or paper) hearing logged.</p>
        <div className="table-wrap">
          <table className="stackable">
            <thead>
              <tr>
                <th>Participant</th>
                <th>Level</th>
                <th>Recording</th>
                <th>Live hearing</th>
                <th>Practice (7 days)</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {participants.map((p) => {
                const c = checklists.get(p.id)
                return (
                  <tr key={p.id}>
                    <td data-label="">
                      <strong>{p.name}</strong>
                    </td>
                    <td data-label="Level">{LEVEL_LABEL[p.level]}</td>
                    <td data-label="Recording">{p.level === 'graduated' ? '—' : tick(c?.recording)}</td>
                    <td data-label="Live hearing">{p.level === 'graduated' ? '—' : tick(c?.liveHearing)}</td>
                    <td data-label="Practice (7 days)">{ticks(p.id)}×</td>
                    <td data-label="">
                      {p.level !== 'graduated' && (
                        <Link className="button secondary pill" href={`/teacher/live-log?participant=${p.id}`}>
                          Log hearing
                        </Link>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>
    </>
  )
}
