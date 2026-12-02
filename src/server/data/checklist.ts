import 'server-only'
import type { CriterionInput } from '@/lib/validation/records'
import { requireAdmin } from '@/server/auth-guard'
import { db } from '@/server/db'

// Saved assessments keep their own snapshot of the criteria, so editing here never changes them.

export async function listCriteria() {
  await requireAdmin()
  return db.checklistCriterion.findMany({ orderBy: [{ position: 'asc' }, { id: 'asc' }] })
}

export async function createCriterion(input: CriterionInput) {
  await requireAdmin()
  await db.checklistCriterion.create({ data: input })
}

export async function updateCriterion(id: number, input: CriterionInput) {
  await requireAdmin()
  await db.checklistCriterion.updateMany({ where: { id }, data: input })
}
