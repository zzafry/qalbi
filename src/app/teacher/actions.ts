'use server'

import { refresh } from 'next/cache'
import { z } from 'zod'
import type { ActionResult } from '@/lib/action-result'
import { getStrings } from '@/lib/i18n'
import { idSchema } from '@/lib/validation/children'
import { requireTeacher } from '@/server/auth-guard'
import { setAttendance } from '@/server/data/facilitation'

const booleanSchema = z.enum(['true', 'false']).transform((v) => v === 'true')

async function fail(): Promise<ActionResult> {
  const { t } = await getStrings()
  return { ok: false, error: t.invalidInput }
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
