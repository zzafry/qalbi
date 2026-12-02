import 'server-only'
import type { Prisma } from '@/generated/prisma/client'
import { parseScores, totalScore } from '@/lib/assessment'
import { isPassportToken, newPassportToken } from '@/lib/passport-token'
import { requireAdmin } from '@/server/auth-guard'
import { db } from '@/server/db'

// What a passport shows (SPEC A3). Never the guardian's name or anything else about the child.
const passportSelect = {
  name: true,
  group: { select: { name: true } },
  attendance: { select: { present: true } },
  assessments: { select: { kind: true, scores: true } },
  activities: { where: { completed: true }, select: { activity: true } },
  decisions: { select: { level: true, decision: true, feedback: true } },
  feedback: { select: { submittedAt: true } },
} satisfies Prisma.ChildSelect

function toPassport(child: Prisma.ChildGetPayload<{ select: typeof passportSelect }>) {
  const score = (kind: 'pre' | 'post') => {
    const assessment = child.assessments.find((a) => a.kind === kind)
    return assessment ? totalScore(parseScores(assessment.scores)) : null
  }
  return {
    name: child.name,
    group: child.group?.name ?? null,
    present: child.attendance?.present ?? null,
    pre: score('pre'),
    post: score('post'),
    activities: child.activities.map((a) => a.activity),
    decisions: child.decisions,
    feedbackGiven: child.feedback !== null,
  }
}

export type Passport = ReturnType<typeof toPassport>

// Public, no login: the exact token or nothing. A wrong and a rotated token both give null (CLAUDE.md rule 4).
export async function getPassportByToken(token: string) {
  if (!isPassportToken(token)) return null
  const child = await db.child.findUnique({ where: { passportToken: token }, select: passportSelect })
  return child && toPassport(child)
}

// For printing: the token goes into the QR code and nowhere else.
export async function listPassportsForPrint(filter: { childId?: number; groupId?: number }) {
  await requireAdmin()
  const children = await db.child.findMany({
    where: { id: filter.childId, groupId: filter.groupId },
    orderBy: [{ group: { name: 'asc' } }, { name: 'asc' }],
    select: { id: true, passportToken: true, ...passportSelect },
  })
  return children.map((child) => ({ id: child.id, token: child.passportToken, passport: toPassport(child) }))
}

// A reprint issues a new link; the old QR code stops working at once.
export async function rotatePassportToken(childId: number) {
  await requireAdmin()
  await db.child.updateMany({
    where: { id: childId },
    data: { passportToken: newPassportToken(), passportIssuedAt: new Date() },
  })
}
