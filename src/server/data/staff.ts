import 'server-only'
import { randomUUID } from 'node:crypto'
import { hashPassword } from 'better-auth/crypto'
import type { StaffInput } from '@/lib/validation/staff'
import { requireAdmin } from '@/server/auth-guard'
import { db } from '@/server/db'
import { isConflict } from './prisma-errors'

export async function listStaff() {
  await requireAdmin()
  return db.user.findMany({
    orderBy: [{ role: 'asc' }, { name: 'asc' }],
    select: { id: true, name: true, email: true, role: true },
  })
}

// Sign-up is disabled, so this writes the same user + credential account that Better Auth's sign-up would.
// Returns false when the email is already used.
export async function createStaff({ name, email, role, password }: StaffInput) {
  await requireAdmin()
  const id = randomUUID()
  try {
    await db.user.create({
      data: {
        id,
        name,
        email,
        role,
        emailVerified: true,
        accounts: {
          create: { id: randomUUID(), accountId: id, providerId: 'credential', password: await hashPassword(password) },
        },
      },
    })
    return true
  } catch (error) {
    if (isConflict(error)) return false
    throw error
  }
}

// Also logs them out everywhere (within 5 minutes: the session cookie cache in auth.ts), so an old password stops working.
export async function setStaffPassword(userId: string, password: string) {
  await requireAdmin()
  const hash = await hashPassword(password)
  await db.$transaction([
    db.account.updateMany({ where: { userId, providerId: 'credential' }, data: { password: hash } }),
    db.session.deleteMany({ where: { userId } }),
  ])
}

// Returns false for your own account, so the committee can't lock itself out.
export async function deleteStaff(userId: string) {
  const admin = await requireAdmin()
  if (userId === admin.id) return false
  await db.user.deleteMany({ where: { id: userId } })
  return true
}
