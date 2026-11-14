// KPI calculations for A3 Reports (SPEC Success Criteria; proposal §3.2). Pure, so they are unit-tested.
import type { Decision, Level } from '@/lib/progression'

export const SESSIONS = ['day1', 'online1', 'online2', 'online3', 'online4', 'day2'] as const
export type Session = (typeof SESSIONS)[number]
export const CHECKPOINTS: Exclude<Level, 'graduated'>[] = ['basic', 'intermediate', 'advanced']

export type ReportInput = {
  participants: { id: string; name: string; level: Level }[]
  attendance: { participant_id: string; session: string; present: boolean }[]
  assessments: { participant_id: string; source: string; checkpoint: Level | null; decision: Decision | null; needed_help: boolean }[]
  independentUse: { participant_id: string; sbl: number; independent: boolean }[]
  feedbackForms: { participant_id: string }[]
}

export const pct = (part: number, whole: number) => (whole ? Math.round((part * 100) / whole) : null)

export function kpis({ participants, attendance, assessments, independentUse, feedbackForms }: ReportInput) {
  const ids = new Set(participants.map((p) => p.id))
  const mine = <T extends { participant_id: string }>(rows: T[]) => rows.filter((r) => ids.has(r.participant_id))

  const attendanceBySession = SESSIONS.map((session) => ({
    session,
    present: mine(attendance).filter((a) => a.session === session && a.present).length,
  }))

  const day1 = new Set(mine(attendance).filter((a) => a.session === 'day1' && a.present).map((a) => a.participant_id))
  const withBaseline = new Set(mine(assessments).filter((a) => a.source === 'baseline').map((a) => a.participant_id))
  const baselineDone = [...day1].filter((id) => withBaseline.has(id)).length

  // "Passing without extra guidance": a Proficient checkpoint decision where the teacher did not tick "needed help".
  const checkpoints = CHECKPOINTS.map((level) => {
    const decided = mine(assessments).filter((a) => a.checkpoint === level && a.decision)
    const assessed = new Set(decided.map((a) => a.participant_id))
    const unaided = new Set(decided.filter((a) => a.decision === 'proficient' && !a.needed_help).map((a) => a.participant_id))
    return { level, assessed: assessed.size, passedUnaided: unaided.size, percent: pct(unaided.size, assessed.size) }
  })

  const independent = [1, 2, 3].map((sbl) => {
    const rows = mine(independentUse).filter((r) => r.sbl === sbl)
    const yes = rows.filter((r) => r.independent).length
    return { sbl, recorded: rows.length, independent: yes, percent: pct(yes, rows.length) }
  })

  const graduates = participants.filter((p) => p.level === 'graduated')
  const feedbackDone = new Set(mine(feedbackForms).map((f) => f.participant_id))
  const feedbackCompleted = graduates.filter((p) => feedbackDone.has(p.id)).length

  return {
    total: participants.length,
    attendanceBySession,
    baseline: { day1: day1.size, done: baselineDone, percent: pct(baselineDone, day1.size) },
    checkpoints,
    independent,
    feedback: { eligible: graduates.length, completed: feedbackCompleted, percent: pct(feedbackCompleted, graduates.length) },
    graduates: graduates.map((p) => p.name).sort((a, b) => a.localeCompare(b)),
  }
}

// RFC 4180 CSV. Cells starting with = + - @ are prefixed so spreadsheets don't run them as formulas.
export function toCsv(rows: (string | number | null | undefined)[][]) {
  return rows
    .map((row) =>
      row
        .map((cell) => {
          let s = cell == null ? '' : String(cell)
          if (/^[=+\-@]/.test(s)) s = `'${s}`
          return /[",\n\r]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s
        })
        .join(','),
    )
    .join('\r\n')
}

// Loads everything kpis() needs. Staff RLS lets admins read all of it.
export async function loadReportInput(supabase: import('@supabase/supabase-js').SupabaseClient): Promise<ReportInput> {
  const [participants, attendance, assessments, independentUse, feedbackForms] = await Promise.all([
    supabase.from('profiles').select('id, name, level').eq('role', 'participant').order('name'),
    supabase.from('attendance').select('participant_id, session, present'),
    supabase.from('assessments').select('participant_id, source, checkpoint, decision, needed_help'),
    supabase.from('independent_use').select('participant_id, sbl, independent'),
    supabase.from('feedback_forms').select('participant_id'),
  ])
  for (const r of [participants, attendance, assessments, independentUse, feedbackForms]) if (r.error) throw new Error(r.error.message)
  return {
    participants: participants.data ?? [],
    attendance: attendance.data ?? [],
    assessments: assessments.data ?? [],
    independentUse: independentUse.data ?? [],
    feedbackForms: feedbackForms.data ?? [],
  }
}
