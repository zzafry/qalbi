import { getSession } from '@/lib/auth'
import { CHECKPOINTS, loadReportInput, SESSIONS, toCsv } from '@/lib/reports'

// A3: CSV downloads. ?kind=graduates (graduation list) or ?kind=participants (one row per participant).
export async function GET(request: Request) {
  const { supabase, profile } = await getSession()
  if (profile?.role !== 'admin') return new Response('Forbidden', { status: 403 })
  const kind = new URL(request.url).searchParams.get('kind')
  const input = await loadReportInput(supabase)

  let rows: (string | number | null)[][]
  if (kind === 'graduates') {
    rows = [['No.', 'Name'], ...input.participants.filter((p) => p.level === 'graduated').map((p, i) => [i + 1, p.name])]
  } else {
    rows = [
      ['Name', 'Level', ...SESSIONS.map((s) => `Present ${s}`), 'Baseline', ...CHECKPOINTS.map((c) => `Checkpoint ${c}`), 'SBL1', 'SBL2', 'SBL3', 'Feedback form'],
      ...input.participants.map((p) => {
        const mine = <T extends { participant_id: string }>(xs: T[]) => xs.filter((x) => x.participant_id === p.id)
        const checkpoint = (level: string) => {
          const d = mine(input.assessments).filter((a) => a.checkpoint === level && a.decision)
          if (!d.length) return ''
          const passed = d.find((a) => a.decision === 'proficient')
          return passed ? (passed.needed_help ? 'proficient (with help)' : 'proficient') : d[d.length - 1].decision
        }
        const sbl = (n: number) => {
          const r = mine(input.independentUse).find((x) => x.sbl === n)
          return r ? (r.independent ? 'yes' : 'no') : ''
        }
        return [
          p.name,
          p.level,
          ...SESSIONS.map((s) => (mine(input.attendance).some((a) => a.session === s && a.present) ? 'yes' : '')),
          mine(input.assessments).some((a) => a.source === 'baseline') ? 'yes' : '',
          ...CHECKPOINTS.map(checkpoint),
          sbl(1),
          sbl(2),
          sbl(3),
          mine(input.feedbackForms).length ? 'yes' : '',
        ]
      }),
    ]
  }
  return new Response(`﻿${toCsv(rows)}`, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="qalbi-${kind === 'graduates' ? 'graduates' : 'participants'}.csv"`,
    },
  })
}
