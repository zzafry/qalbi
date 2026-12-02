import { toCsv } from '@/lib/csv'
import { klDate } from '@/lib/dates'
import { reportRows } from '@/lib/reports'
import { getReportChildren } from '@/server/data/reports'

// One row per child, for the committee's CCAP evidence. getReportChildren() checks the caller is an admin.
export async function GET() {
  const csv = toCsv(reportRows(await getReportChildren()))
  return new Response(`﻿${csv}`, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="qalbi-children-${klDate()}.csv"`,
      'Cache-Control': 'no-store',
    },
  })
}
