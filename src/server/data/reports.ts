import 'server-only'
import { parseScores, totalScore } from '@/lib/assessment'
import type { ReportChild } from '@/lib/reports'
import { requireAdmin } from '@/server/auth-guard'
import { db } from '@/server/db'

export async function getReportChildren(): Promise<ReportChild[]> {
  await requireAdmin()
  const children = await db.child.findMany({
    orderBy: [{ group: { name: 'asc' } }, { name: 'asc' }],
    select: {
      name: true,
      group: { select: { name: true } },
      attendance: { select: { present: true } },
      assessments: { select: { kind: true, scores: true } },
      activities: { where: { completed: true }, select: { activity: true } },
      decisions: { select: { level: true, decision: true, neededHelp: true } },
      feedback: { select: { answers: true } },
    },
  })
  return children.map((c) => {
    const score = (kind: 'pre' | 'post') => {
      const a = c.assessments.find((x) => x.kind === kind)
      return a ? totalScore(parseScores(a.scores)) : null
    }
    return {
      name: c.name,
      group: c.group?.name ?? null,
      present: c.attendance?.present ?? null,
      pre: score('pre'),
      post: score('post'),
      activities: c.activities.map((a) => a.activity),
      decisions: c.decisions,
      feedback: c.feedback ? (c.feedback.answers as Record<string, number>) : null,
    }
  })
}
