import 'server-only'
import type { Prisma } from '@/generated/prisma/client'
import type { ScoredCriterion } from '@/lib/assessment'
import type { FeedbackAnswers } from '@/lib/feedback'
import type { Activity, ChildProgress, Level } from '@/lib/progress'
import { requireTeacher } from '@/server/auth-guard'
import { db } from '@/server/db'
import { isConflict } from './prisma-errors'

// Teachers read every child and write the day's records (SPEC access rules). Never selects the passport token.

const progressSelect = {
  attendance: { select: { present: true } },
  assessments: { select: { kind: true } },
  activities: { select: { activity: true, completed: true, note: true } },
  decisions: { select: { level: true } },
  feedback: { select: { submittedAt: true } },
} satisfies Prisma.ChildSelect

function toProgress(child: Prisma.ChildGetPayload<{ select: typeof progressSelect }>): ChildProgress {
  return {
    present: child.attendance?.present ?? null,
    assessments: child.assessments.map((a) => a.kind),
    completedActivities: child.activities.filter((a) => a.completed).map((a) => a.activity),
    decisionLevels: child.decisions.map((d) => d.level),
    hasFeedback: child.feedback !== null,
  }
}

export async function listGroupsForTeacher() {
  const user = await requireTeacher()
  const [groups, ungrouped] = await Promise.all([
    db.group.findMany({
      orderBy: { name: 'asc' },
      select: {
        id: true,
        name: true,
        _count: { select: { children: true } },
        facilitators: { where: { id: user.id }, select: { id: true } },
      },
    }),
    db.child.count({ where: { groupId: null } }),
  ])
  return {
    mine: groups.filter((g) => g.facilitators.length > 0),
    others: groups.filter((g) => g.facilitators.length === 0),
    ungrouped,
  }
}

// groupId null = children without a group. Returns null for a group that doesn't exist.
export async function getGroupChildren(groupId: number | null) {
  await requireTeacher()
  const group = groupId === null ? null : await db.group.findUnique({ where: { id: groupId }, select: { name: true } })
  if (groupId !== null && !group) return null
  const children = await db.child.findMany({
    where: { groupId },
    orderBy: { name: 'asc' },
    select: { id: true, name: true, ...progressSelect },
  })
  return {
    name: group?.name ?? null,
    children: children.map((c) => ({ id: c.id, name: c.name, progress: toProgress(c) })),
  }
}

export async function getChild(id: number) {
  await requireTeacher()
  const child = await db.child.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      groupId: true,
      group: { select: { name: true } },
      ...progressSelect,
      assessments: { select: { kind: true, scores: true, note: true } },
      decisions: { select: { level: true, decision: true, neededHelp: true, feedback: true } },
      feedback: { select: { submittedAt: true, answers: true } },
    },
  })
  if (!child) return null
  return {
    id: child.id,
    name: child.name,
    groupId: child.groupId,
    group: child.group,
    assessments: child.assessments,
    activities: child.activities,
    decisions: child.decisions,
    feedback: child.feedback,
    progress: toProgress(child),
  }
}

export async function listActiveCriteria() {
  await requireTeacher()
  return db.checklistCriterion.findMany({
    where: { active: true },
    orderBy: [{ position: 'asc' }, { id: 'asc' }],
    select: { id: true, nameMs: true, nameEn: true, maxScore: true },
  })
}

// Returns false when the child was deleted meanwhile.
async function save(write: (teacherId: string) => Promise<unknown>) {
  const user = await requireTeacher()
  try {
    await write(user.id)
    return true
  } catch (error) {
    if (isConflict(error)) return false
    throw error
  }
}

export function setAttendance(childId: number, present: boolean) {
  return save((markedById) =>
    db.attendance.upsert({
      where: { childId },
      create: { childId, present, markedById },
      update: { present, markedById, markedAt: new Date() },
    }),
  )
}

export function saveAssessment(childId: number, kind: 'pre' | 'post', scores: ScoredCriterion[], note: string | null) {
  return save((teacherId) =>
    db.assessment.upsert({
      where: { childId_kind: { childId, kind } },
      create: { childId, kind, scores, note, teacherId },
      update: { scores, note, teacherId },
    }),
  )
}

export function saveActivity(childId: number, activity: Activity, completed: boolean, note: string | null) {
  return save((teacherId) =>
    db.activityRecord.upsert({
      where: { childId_activity: { childId, activity } },
      create: { childId, activity, completed, note, teacherId },
      update: { completed, note, teacherId },
    }),
  )
}

export type Decision = 'proficient' | 'further_practice' | 'individual_guidance'

export function saveDecision(
  childId: number,
  level: Level,
  decision: Decision,
  neededHelp: boolean,
  feedback: string | null,
) {
  return save((teacherId) =>
    db.checkpointDecision.upsert({
      where: { childId_level: { childId, level } },
      create: { childId, level, decision, neededHelp, feedback, teacherId },
      update: { decision, neededHelp, feedback, teacherId },
    }),
  )
}

export function saveFeedback(childId: number, answers: FeedbackAnswers) {
  return save(() =>
    db.feedback.upsert({
      where: { childId },
      create: { childId, answers },
      update: { answers, submittedAt: new Date() },
    }),
  )
}
