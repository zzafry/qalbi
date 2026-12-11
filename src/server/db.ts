import 'server-only'
import { dbAdapter } from './db-adapter'
import { env } from '@/config/env'
import { PrismaClient } from '@/generated/prisma/client'

// One client per server instance; dev hot reloads would otherwise open a new pool on every change.
const globalForDb = globalThis as unknown as { db?: PrismaClient }

export const db = globalForDb.db ?? new PrismaClient({ adapter: dbAdapter(env.DATABASE_URL) })

if (process.env.NODE_ENV !== 'production') globalForDb.db = db
