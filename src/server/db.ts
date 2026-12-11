import 'server-only'
import { PrismaNeon } from '@prisma/adapter-neon'
import { env } from '@/config/env'
import { PrismaClient } from '@/generated/prisma/client'

// Neon's serverless driver talks over WebSockets on port 443, so it works on networks that block Postgres' port 5432.
// One client per server instance; dev hot reloads would otherwise open a new pool on every change.
const globalForDb = globalThis as unknown as { db?: PrismaClient }

export const db =
  globalForDb.db ?? new PrismaClient({ adapter: new PrismaNeon({ connectionString: env.DATABASE_URL }) })

if (process.env.NODE_ENV !== 'production') globalForDb.db = db
