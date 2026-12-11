import { PrismaNeon } from '@prisma/adapter-neon'
import { PrismaPg } from '@prisma/adapter-pg'

// Neon's serverless driver talks over WebSockets on port 443, so it works on networks that block Postgres' port 5432.
// It only speaks to Neon, so any other Postgres (CI, a local server) uses the plain TCP driver.
export function dbAdapter(connectionString: string) {
  const host = new URL(connectionString).hostname
  return host.endsWith('.neon.tech') ? new PrismaNeon({ connectionString }) : new PrismaPg({ connectionString })
}
