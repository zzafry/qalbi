import 'server-only'
import { klDateToUtc } from '@/lib/dates'
import { newPassportToken } from '@/lib/passport-token'
import type { ChildInput } from '@/lib/validation/children'
import { requireAdmin, requireTeacher } from '@/server/auth-guard'
import { db } from '@/server/db'
import { isConflict } from './prisma-errors'

// Never selects the passport token: it only leaves the server on the printed passport.
export async function listChildren() {
  await requireAdmin()
  return db.child.findMany({
    orderBy: { name: 'asc' },
    select: { id: true, name: true, groupId: true, guardianName: true, consentAt: true },
  })
}

// Admins and facilitators both register children; whoever does it is recorded as having seen the consent form.
// Returns false when the chosen group was deleted meanwhile.
export async function createChild({ name, guardianName, consentDate, groupId }: ChildInput) {
  const user = await requireTeacher()
  try {
    await db.child.create({
      data: {
        name,
        guardianName,
        groupId,
        consentAt: klDateToUtc(consentDate),
        consentRecordedById: user.id,
        passportToken: newPassportToken(),
      },
    })
    return true
  } catch (error) {
    if (isConflict(error)) return false
    throw error
  }
}

export async function setChildGroup(id: number, groupId: number | null) {
  await requireAdmin()
  try {
    await db.child.updateMany({ where: { id }, data: { groupId } })
    return true
  } catch (error) {
    if (isConflict(error)) return false
    throw error
  }
}
