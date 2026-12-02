'use server'

import { refresh } from 'next/cache'
import type { ActionResult } from '@/lib/action-result'
import { getStrings } from '@/lib/i18n'
import { childGroupSchema, childSchema, groupSchema, idSchema } from '@/lib/validation/children'
import { requireAdmin } from '@/server/auth-guard'
import { createChild, setChildGroup } from '@/server/data/children'
import { createGroup, deleteGroup, renameGroup } from '@/server/data/groups'

async function fail(key: 'invalidInput' | 'nameTaken'): Promise<ActionResult> {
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
