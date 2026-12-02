// Seeds the reference data. Safe to run again: nothing a person wrote is replaced, and each part is skipped once done.
// The first admin comes from SEED_ADMIN_* and is skipped when that email already exists.
import { randomUUID } from 'node:crypto'
import { hashPassword } from 'better-auth/crypto'
import { config } from 'dotenv'
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '../src/generated/prisma/client'
import { MODULE_TOPICS } from './module-content'

config({ path: '.env.local', quiet: true })
const url = process.env.DATABASE_URL
if (!url) throw new Error('DATABASE_URL is not set')
const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) })

// Draft pre/post checklist until the Bureau of Teachers sends theirs (SPEC Open Question 5). Editable in the app.
const CHECKLIST = [
  ['Mengenal huruf hijaiyah', 'Recognises hijaiyah letters'],
  ['Makhraj huruf', 'Makhraj (where each letter is pronounced)'],
  ['Hukum tajwid asas', 'Basic tajweed rules'],
  ['Kelancaran bacaan', 'Reading fluency'],
] as const

async function main() {
  // Loads the module's topics (SPEC Open Question 1: the module's phases replace the proposal's 9 topics).
  // Only while every existing topic is untouched, so nothing a teacher wrote, approved or logged is ever replaced.
  const topics = await db.topic.findMany({
    select: { notesMs: true, notesEn: true, lastEditedById: true, approvedAt: true, _count: true },
  })
  const untouched = topics.every(
    (t) =>
      !t.notesMs && !t.notesEn && !t.lastEditedById && !t.approvedAt && !t._count.audio && !t._count.logbookEntries,
  )
  if (untouched) {
    const position = { basic: 0, intermediate: 0, advanced: 0 }
    await db.$transaction([
      db.topic.deleteMany(),
      db.topic.createMany({
        data: MODULE_TOPICS.map((topic) => ({ ...topic, position: ++position[topic.level] })),
      }),
    ])
    console.log(`Loaded ${MODULE_TOPICS.length} topics from the module (replaced ${topics.length} empty ones)`)
  } else {
    console.log('Topics already have content, so they were left as they are')
  }

  if ((await db.checklistCriterion.count()) === 0) {
    await db.checklistCriterion.createMany({
      data: CHECKLIST.map(([nameMs, nameEn], i) => ({ position: i + 1, nameMs, nameEn })),
    })
    console.log(`Added ${CHECKLIST.length} draft checklist criteria`)
  }

  await db.setting.upsert({
    where: { key: 'programme_date' },
    update: {},
    create: { key: 'programme_date', value: '2026-12-12' },
  })

  const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase()
  const password = process.env.SEED_ADMIN_PASSWORD
  if (email && password && !(await db.user.findUnique({ where: { email } }))) {
    if (password.length < 12) throw new Error('SEED_ADMIN_PASSWORD must be at least 12 characters')
    const id = randomUUID()
    await db.user.create({
      data: {
        id,
        email,
        name: process.env.SEED_ADMIN_NAME || 'Admin',
        role: 'admin',
        emailVerified: true,
        // The same shape Better Auth writes for an email + password account.
        accounts: {
          create: { id: randomUUID(), accountId: id, providerId: 'credential', password: await hashPassword(password) },
        },
      },
    })
    console.log('Added the first admin')
  }
}

main()
  .catch((error) => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(() => db.$disconnect())
