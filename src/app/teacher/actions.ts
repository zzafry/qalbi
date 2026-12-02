'use server'

import { refresh } from 'next/cache'
import { z } from 'zod'
import type { ActionResult } from '@/lib/action-result'
import { scoreCriteria } from '@/lib/assessment'
import { getStrings } from '@/lib/i18n'
import { idSchema } from '@/lib/validation/children'
import { parseFeedback } from '@/lib/feedback'
import {
  activitySchema,
  assessmentKindSchema,
  checkboxSchema,
  decisionSchema,
  levelSchema,
  noteSchema,
  teachingSessionSchema,
} from '@/lib/validation/records'
import { requireTeacher } from '@/server/auth-guard'
import {
  listActiveCriteria,
  saveActivity,
  saveAssessment,
  saveDecision,
  saveFeedback,
  setAttendance,
} from '@/server/data/facilitation'
import { createLogbookEntry, deleteLogbookEntry } from '@/server/data/logbook'

const booleanSchema = z.enum(['true', 'false']).transform((v) => v === 'true')

async function fail(
  key: 'invalidInput' | 'scoreEveryCriterion' | 'answerEveryQuestion' | 'pickTopic' = 'invalidInput',
): Promise<ActionResult> {
  const { t } = await getStrings()
  return { ok: false, error: t[key] }
}

async function result(saved: boolean): Promise<ActionResult> {
  if (!saved) return fail()
  refresh()
  return { ok: true }
}

export async function markAttendance(_: unknown, form: FormData): Promise<ActionResult> {
  await requireTeacher()
  const childId = idSchema.safeParse(form.get('childId'))
  const present = booleanSchema.safeParse(form.get('present'))
  if (!childId.success || !present.success) return fail()
  return result(await setAttendance(childId.data, present.data))
}

export async function recordAssessment(_: unknown, form: FormData): Promise<ActionResult> {
  await requireTeacher()
  const childId = idSchema.safeParse(form.get('childId'))
  const kind = assessmentKindSchema.safeParse(form.get('kind'))
  const note = noteSchema.safeParse(form.get('note') ?? '')
  if (!childId.success || !kind.success || !note.success) return fail()
  const scores = scoreCriteria(await listActiveCriteria(), (id) => form.get(`score_${id}`))
  if (!scores) return fail('scoreEveryCriterion')
  return result(await saveAssessment(childId.data, kind.data, scores, note.data))
}

export async function recordActivity(_: unknown, form: FormData): Promise<ActionResult> {
  await requireTeacher()
  const childId = idSchema.safeParse(form.get('childId'))
  const activity = activitySchema.safeParse(form.get('activity'))
  const completed = checkboxSchema.safeParse(form.get('completed'))
  const note = noteSchema.safeParse(form.get('note') ?? '')
  if (!childId.success || !activity.success || !completed.success || !note.success) return fail()
  return result(await saveActivity(childId.data, activity.data, completed.data, note.data))
}

export async function recordDecision(_: unknown, form: FormData): Promise<ActionResult> {
  await requireTeacher()
  const childId = idSchema.safeParse(form.get('childId'))
  const level = levelSchema.safeParse(form.get('level'))
  const decision = decisionSchema.safeParse(form.get('decision'))
  const neededHelp = checkboxSchema.safeParse(form.get('neededHelp'))
  const feedback = noteSchema.safeParse(form.get('feedback') ?? '')
  if (!childId.success || !level.success || !decision.success || !neededHelp.success || !feedback.success) {
    return fail()
  }
  return result(await saveDecision(childId.data, level.data, decision.data, neededHelp.data, feedback.data))
}

export async function recordFeedback(_: unknown, form: FormData): Promise<ActionResult> {
  await requireTeacher()
  const childId = idSchema.safeParse(form.get('childId'))
  if (!childId.success) return fail()
  const answers = parseFeedback((question) => form.get(question))
  if (!answers) return fail('answerEveryQuestion')
  return result(await saveFeedback(childId.data, answers))
}

export async function addLogbookEntry(_: unknown, form: FormData): Promise<ActionResult> {
  await requireTeacher()
  const session = teachingSessionSchema.safeParse(form.get('session'))
  const topicIds = z.array(idSchema).max(20).safeParse(form.getAll('topicId'))
  const notes = noteSchema.safeParse(form.get('notes') ?? '')
  if (!session.success || !topicIds.success || !notes.success) return fail()
  if (topicIds.data.length === 0) return fail('pickTopic')
  return result(await createLogbookEntry(session.data, topicIds.data, notes.data))
}

export async function removeLogbookEntry(_: unknown, form: FormData): Promise<ActionResult> {
  await requireTeacher()
  const id = idSchema.safeParse(form.get('id'))
  if (!id.success) return fail()
  await deleteLogbookEntry(id.data)
  return result(true)
}
