'use server'

import { refresh, updateTag } from 'next/cache'
import { z } from 'zod'
import type { ActionResult } from '@/lib/action-result'
import { getStrings } from '@/lib/i18n'
import { newTopicSchema } from '@/lib/validation/content'
import { childGroupSchema, childSchema, groupSchema, idSchema } from '@/lib/validation/children'
import { criterionSchema } from '@/lib/validation/records'
import { passwordSchema, staffSchema } from '@/lib/validation/staff'
import { requireAdmin } from '@/server/auth-guard'
import { createCriterion, updateCriterion } from '@/server/data/checklist'
import { createChild, setChildGroup } from '@/server/data/children'
import { CONTENT_TAG, createTopic, deleteTopic } from '@/server/data/content'
import { createGroup, deleteGroup, renameGroup, setGroupFacilitators } from '@/server/data/groups'
import { rotatePassportToken } from '@/server/data/passports'
import { deleteAllChildren, deleteChild, setRetentionDate } from '@/server/data/privacy'
import { createStaff, deleteStaff, setStaffPassword } from '@/server/data/staff'

const userIdSchema = z.string().min(1).max(64)
const userIdsSchema = z.array(userIdSchema).max(50)

async function fail(key: 'invalidInput' | 'nameTaken' | 'emailTaken' | 'notYetRetention'): Promise<ActionResult> {
  const { t } = await getStrings()
  return { ok: false, error: t[key] }
}

function done(): ActionResult {
  refresh()
  return { ok: true }
}

export async function addGroup(_: unknown, form: FormData): Promise<ActionResult> {
  await requireAdmin()
  const parsed = groupSchema.safeParse({ name: form.get('name') })
  if (!parsed.success) return fail('invalidInput')
  return (await createGroup(parsed.data.name)) ? done() : fail('nameTaken')
}

export async function editGroup(_: unknown, form: FormData): Promise<ActionResult> {
  await requireAdmin()
  const id = idSchema.safeParse(form.get('id'))
  const parsed = groupSchema.safeParse({ name: form.get('name') })
  if (!id.success || !parsed.success) return fail('invalidInput')
  return (await renameGroup(id.data, parsed.data.name)) ? done() : fail('nameTaken')
}

export async function removeGroup(_: unknown, form: FormData): Promise<ActionResult> {
  await requireAdmin()
  const id = idSchema.safeParse(form.get('id'))
  if (!id.success) return fail('invalidInput')
  await deleteGroup(id.data)
  return done()
}

export async function addChild(_: unknown, form: FormData): Promise<ActionResult> {
  await requireAdmin()
  const parsed = childSchema.safeParse({
    name: form.get('name'),
    guardianName: form.get('guardianName'),
    consentDate: form.get('consentDate'),
    groupId: form.get('groupId'),
  })
  if (!parsed.success) return fail('invalidInput')
  return (await createChild(parsed.data)) ? done() : fail('invalidInput')
}

export async function moveChild(_: unknown, form: FormData): Promise<ActionResult> {
  await requireAdmin()
  const parsed = childGroupSchema.safeParse({ id: form.get('id'), groupId: form.get('groupId') })
  if (!parsed.success) return fail('invalidInput')
  return (await setChildGroup(parsed.data.id, parsed.data.groupId)) ? done() : fail('invalidInput')
}

export async function assignFacilitators(_: unknown, form: FormData): Promise<ActionResult> {
  await requireAdmin()
  const id = idSchema.safeParse(form.get('id'))
  const userIds = userIdsSchema.safeParse(form.getAll('userId'))
  if (!id.success || !userIds.success) return fail('invalidInput')
  return (await setGroupFacilitators(id.data, userIds.data)) ? done() : fail('invalidInput')
}

export async function addStaff(_: unknown, form: FormData): Promise<ActionResult> {
  await requireAdmin()
  const parsed = staffSchema.safeParse({
    name: form.get('name'),
    email: form.get('email'),
    role: form.get('role'),
    password: form.get('password'),
  })
  if (!parsed.success) return fail('invalidInput')
  return (await createStaff(parsed.data)) ? done() : fail('emailTaken')
}

export async function changeStaffPassword(_: unknown, form: FormData): Promise<ActionResult> {
  await requireAdmin()
  const userId = userIdSchema.safeParse(form.get('userId'))
  const password = passwordSchema.safeParse(form.get('password'))
  if (!userId.success || !password.success) return fail('invalidInput')
  await setStaffPassword(userId.data, password.data)
  return done()
}

export async function removeStaff(_: unknown, form: FormData): Promise<ActionResult> {
  await requireAdmin()
  const userId = userIdSchema.safeParse(form.get('userId'))
  if (!userId.success) return fail('invalidInput')
  return (await deleteStaff(userId.data)) ? done() : fail('invalidInput')
}

function parseCriterion(form: FormData) {
  return criterionSchema.safeParse({
    nameMs: form.get('nameMs'),
    nameEn: form.get('nameEn'),
    maxScore: form.get('maxScore'),
    position: form.get('position'),
    active: form.get('active'),
  })
}

export async function addCriterion(_: unknown, form: FormData): Promise<ActionResult> {
  await requireAdmin()
  const parsed = parseCriterion(form)
  if (!parsed.success) return fail('invalidInput')
  await createCriterion(parsed.data)
  return done()
}

export async function editCriterion(_: unknown, form: FormData): Promise<ActionResult> {
  await requireAdmin()
  const id = idSchema.safeParse(form.get('id'))
  const parsed = parseCriterion(form)
  if (!id.success || !parsed.success) return fail('invalidInput')
  await updateCriterion(id.data, parsed.data)
  return done()
}

export async function addTopic(_: unknown, form: FormData): Promise<ActionResult> {
  await requireAdmin()
  const parsed = newTopicSchema.safeParse({
    level: form.get('level'),
    titleMs: form.get('titleMs'),
    titleEn: form.get('titleEn'),
    surahRange: form.get('surahRange') ?? '',
  })
  if (!parsed.success) return fail('invalidInput')
  await createTopic(parsed.data.level, parsed.data.titleMs, parsed.data.titleEn, parsed.data.surahRange)
  updateTag(CONTENT_TAG)
  return done()
}

export async function removeTopic(_: unknown, form: FormData): Promise<ActionResult> {
  await requireAdmin()
  const id = idSchema.safeParse(form.get('id'))
  if (!id.success) return fail('invalidInput')
  await deleteTopic(id.data)
  updateTag(CONTENT_TAG)
  return done()
}

export async function newPassportLink(_: unknown, form: FormData): Promise<ActionResult> {
  await requireAdmin()
  const id = idSchema.safeParse(form.get('id'))
  if (!id.success) return fail('invalidInput')
  await rotatePassportToken(id.data)
  return done()
}

export async function removeChild(_: unknown, form: FormData): Promise<ActionResult> {
  await requireAdmin()
  const id = idSchema.safeParse(form.get('id'))
  if (!id.success) return fail('invalidInput')
  await deleteChild(id.data)
  return done()
}

export async function saveRetentionDate(_: unknown, form: FormData): Promise<ActionResult> {
  await requireAdmin()
  const date = z.union([z.iso.date(), z.literal('')]).safeParse(form.get('retentionDate'))
  if (!date.success) return fail('invalidInput')
  await setRetentionDate(date.data || null)
  return done()
}

export async function removeAllChildren(): Promise<ActionResult> {
  await requireAdmin()
  return (await deleteAllChildren()) ? done() : fail('notYetRetention')
}
