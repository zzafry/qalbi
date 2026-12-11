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
  // Loads the module's topics (SPEC Open Question 1), matched by titleMs. A topic nobody has touched (no teacher edit,
  // not approved, no audio, no logbook entry) is brought up to date; a missing one is added. A touched topic is
  // skipped, so this is safe on production and nothing a teacher wrote is ever replaced. Running it again changes nothing.
  const topics = await db.topic.findMany({
    select: {
      id: true,
      titleMs: true,
      titleEn: true,
      notesMs: true,
      notesEn: true,
      surahRange: true,
      lastEditedById: true,
      approvedAt: true,
      _count: { select: { audio: true, logbookEntries: true } },
    },
  })
  const position = { basic: 0, intermediate: 0, advanced: 0 }
  const counts = { added: 0, updated: 0, unchanged: 0 }
  const skipped: string[] = []
  for (const topic of MODULE_TOPICS) {
    const pos = ++position[topic.level]
    const found = topics.find((t) => t.titleMs === topic.titleMs)
    if (!found) {
      await db.topic.create({ data: { ...topic, position: pos } })
      counts.added++
    } else if (found.lastEditedById || found.approvedAt || found._count.audio || found._count.logbookEntries) {
      skipped.push(topic.titleMs)
    } else if (
      found.titleEn === topic.titleEn &&
      found.notesMs === topic.notesMs &&
      found.notesEn === topic.notesEn &&
      found.surahRange === topic.surahRange
    ) {
      counts.unchanged++
    } else {
      const { titleEn, notesMs, notesEn, surahRange } = topic
      await db.topic.update({ where: { id: found.id }, data: { titleEn, notesMs, notesEn, surahRange } })
      counts.updated++
    }
  }
  console.log(
    `Module topics: ${counts.added} added, ${counts.updated} updated, ${counts.unchanged} unchanged, ${skipped.length} skipped`,
  )
  if (skipped.length) console.log(`Skipped (a teacher edited, approved or used them): ${skipped.join(', ')}`)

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
