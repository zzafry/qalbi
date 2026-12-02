'use server'

import { refresh } from 'next/cache'
import { z } from 'zod'
import type { ActionResult } from '@/lib/action-result'
import { scoreCriteria } from '@/lib/assessment'
import { getStrings } from '@/lib/i18n'
import { idSchema } from '@/lib/validation/children'
import { activitySchema, assessmentKindSchema, checkboxSchema, noteSchema } from '@/lib/validation/records'
import { requireTeacher } from '@/server/auth-guard'
import { listActiveCriteria, saveActivity, saveAssessment, setAttendance } from '@/server/data/facilitation'

const booleanSchema = z.enum(['true', 'false']).transform((v) => v === 'true')

async function fail(key: 'invalidInput' | 'scoreEveryCriterion' = 'invalidInput'): Promise<ActionResult> {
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
