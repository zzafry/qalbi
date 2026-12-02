// Seeds the reference data. Safe to run again: each part is skipped when its table already has rows.
// The first admin comes from SEED_ADMIN_* and is skipped when that email already exists.
import { randomUUID } from 'node:crypto'
import { hashPassword } from 'better-auth/crypto'
import { config } from 'dotenv'
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '../src/generated/prisma/client'

config({ path: '.env.local', quiet: true })
const url = process.env.DATABASE_URL
if (!url) throw new Error('DATABASE_URL is not set')
const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) })

// The 9 topics from the proposal §5.1. Notes start empty and unapproved, so nothing shows publicly until a
// teacher writes and approves them. TODO(content): replace once the module is final (SPEC Open Question 1).
const TOPICS = [
  [
    'basic',
    'Pengenalan Tajwid / Hukum Nun (Izhar, Idgham)',
    'Introduction to Tajwid / Rules of Nun (Izhar, Idgham)',
    'Surah al-Nas – Surah al-Dhuha',
  ],
  [
    'basic',
    "Hukum Nun (Ikhfa', Iqlab), Mim, Lam & Ra'",
    "Rules of Nun (Ikhfa', Iqlab), Mim, Lam & Ra'",
    'Surah al-Nas – Surah al-Dhuha',
  ],
  ['basic', "Hukum Lam dan Ra'", "Rules of Lam and Ra'", 'Surah al-Nas – Surah al-Dhuha'],
  ['intermediate', 'Hukum Mad (Bahagian 1)', 'Rules of Mad (Part 1)', "Surah al-A'la – Surah al-Insyiqaq"],
  ['intermediate', 'Hukum Mad (Bahagian 2)', 'Rules of Mad (Part 2)', "Surah al-A'la – Surah al-Insyiqaq"],
  ['intermediate', "Waqaf dan Ibtida'", "Waqaf and Ibtida'", 'Surah al-Infitar & Surah al-Mutaffifin'],
  ['advanced', 'Makhraj al-Huruf', 'Makhraj al-Huruf', "Surah al-Takwir – Surah 'Abasa"],
  ['advanced', 'Sifat al-Huruf', 'Sifat al-Huruf', "Surah al-Nazi'at"],
  ['advanced', 'Bacaan Tebal dan Nipis', 'Thick and thin recitation', "Surah al-Naba'"],
] as const

// Draft pre/post checklist until the Bureau of Teachers sends theirs (SPEC Open Question 5). Editable in the app.
const CHECKLIST = [
  ['Mengenal huruf hijaiyah', 'Recognises hijaiyah letters'],
  ['Makhraj huruf', 'Makhraj (where each letter is pronounced)'],
  ['Hukum tajwid asas', 'Basic tajweed rules'],
  ['Kelancaran bacaan', 'Reading fluency'],
] as const

async function main() {
  if ((await db.topic.count()) === 0) {
    const position = { basic: 0, intermediate: 0, advanced: 0 }
    await db.topic.createMany({
      data: TOPICS.map(([level, titleMs, titleEn, surahRange]) => ({
        level,
        position: ++position[level],
        titleMs,
        titleEn,
        surahRange,
      })),
    })
    console.log(`Added ${TOPICS.length} topics`)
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
