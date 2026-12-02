import 'server-only'
import { klDate } from '@/lib/dates'
import { buildReport, type Report } from '@/lib/reports'
import { canBulkDelete } from '@/lib/retention'
import { requireAdmin } from '@/server/auth-guard'
import { db } from '@/server/db'
import { getReportChildren } from './reports'

// Children's data is personal data of minors (PDPA 2010). Deleting a child removes every record about them (cascade).

export async function deleteChild(id: number) {
  await requireAdmin()
  await db.child.deleteMany({ where: { id } })
}

export async function getPrivacyStatus() {
  await requireAdmin()
  const [retention, children] = await Promise.all([
    db.setting.findUnique({ where: { key: 'retention_date' } }),
    db.child.count(),
  ])
  return { retentionDate: retention?.value ?? null, children }
}

export async function setRetentionDate(date: string | null) {
  await requireAdmin()
  if (date === null) await db.setting.deleteMany({ where: { key: 'retention_date' } })
  else
    await db.setting.upsert({
      where: { key: 'retention_date' },
      create: { key: 'retention_date', value: date },
      update: { value: date },
    })
}

// Saves the anonymous report first, then deletes every child, in one transaction. Returns false before the date.
export async function deleteAllChildren() {
  const { retentionDate } = await getPrivacyStatus()
  if (!canBulkDelete(retentionDate, klDate())) return false
  const archive = { archivedOn: klDate(), report: buildReport(await getReportChildren()) }
  await db.$transaction([
    db.setting.upsert({
      where: { key: 'report_archive' },
      create: { key: 'report_archive', value: JSON.stringify(archive) },
      update: { value: JSON.stringify(archive) },
    }),
    db.child.deleteMany(),
  ])
  return true
}

export async function getReportArchive(): Promise<{ archivedOn: string; report: Report } | null> {
  await requireAdmin()
  const setting = await db.setting.findUnique({ where: { key: 'report_archive' } })
  return setting ? JSON.parse(setting.value) : null
}
