import 'server-only'
import { requireAdmin } from '@/server/auth-guard'
import { db } from '@/server/db'
import { isConflict } from './prisma-errors'

export async function listGroups() {
  await requireAdmin()
  return db.group.findMany({
    orderBy: { name: 'asc' },
    select: {
      id: true,
      name: true,
      facilitators: { select: { id: true, name: true }, orderBy: { name: 'asc' } },
      _count: { select: { children: true } },
    },
  })
}

// Renames the group and replaces its facilitators with exactly these staff accounts, in one save.
// Returns false when the name is taken or the group was deleted meanwhile.
export async function updateGroup(id: number, name: string, userIds: string[]) {
  await requireAdmin()
  try {
    await db.group.update({
      where: { id },
      data: { name, facilitators: { set: userIds.map((userId) => ({ id: userId })) } },
    })
    return true
  } catch (error) {
    if (isConflict(error)) return false
    throw error
  }
}

// Returns false when the name is already used by another group.
export async function createGroup(name: string) {
  await requireAdmin()
  try {
    await db.group.create({ data: { name } })
    return true
  } catch (error) {
    if (isConflict(error)) return false
    throw error
  }
}

// Its children stay registered, without a group.
export async function deleteGroup(id: number) {
  await requireAdmin()
  await db.group.deleteMany({ where: { id } })
}
