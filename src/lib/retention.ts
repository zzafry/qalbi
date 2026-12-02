// The bulk delete of children's personal data opens on the retention date (Malaysian calendar dates, YYYY-MM-DD).
export const canBulkDelete = (retentionDate: string | null, today: string) => !!retentionDate && today >= retentionDate
