import 'server-only'
import { hasRole } from '@/lib/roles'
import { requireTeacher } from '@/server/auth-guard'
import { db } from '@/server/db'
import { isConflict } from './prisma-errors'

export type TeachingSession = 'teaching1' | 'teaching2' | 'teaching3'

export async function listLogbook() {
  await requireTeacher()
  return db.logbookEntry.findMany({
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      session: true,
      notes: true,
      createdAt: true,
      teacherId: true,
      teacher: { select: { name: true } },
      topics: { orderBy: [{ level: 'asc' }, { position: 'asc' }], select: { id: true, titleMs: true, titleEn: true } },
    },
  })
}

// Staff-only, so unapproved topics are listed too.
export async function listTopicTitles() {
  await requireTeacher()
  return db.topic.findMany({
    orderBy: [{ level: 'asc' }, { position: 'asc' }],
    select: { id: true, titleMs: true, titleEn: true },
  })
}

// Returns false when a chosen topic was deleted meanwhile.
export async function createLogbookEntry(session: TeachingSession, topicIds: number[], notes: string | null) {
  const user = await requireTeacher()
  try {
    await db.logbookEntry.create({
      data: { session, notes, teacherId: user.id, topics: { connect: topicIds.map((id) => ({ id })) } },
    })
    return true
  } catch (error) {
    if (isConflict(error)) return false
    throw error
  }
}

// Only whoever wrote the entry, or an admin, can delete it.
export async function deleteLogbookEntry(id: number) {
  const user = await requireTeacher()
  await db.logbookEntry.deleteMany({
    where: hasRole(user.role, 'admin') ? { id } : { id, teacherId: user.id },
  })
}
