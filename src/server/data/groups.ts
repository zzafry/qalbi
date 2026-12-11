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

// Replaces the group's facilitators with exactly these staff accounts.
export async function setGroupFacilitators(id: number, userIds: string[]) {
  await requireAdmin()
  try {
    await db.group.update({
      where: { id },
      data: { facilitators: { set: userIds.map((userId) => ({ id: userId })) } },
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

export async function renameGroup(id: number, name: string) {
  await requireAdmin()
  try {
    await db.group.updateMany({ where: { id }, data: { name } })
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
