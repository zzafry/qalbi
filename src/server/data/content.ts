import 'server-only'
import { cacheTag } from 'next/cache'
import { arabicHeading, cleanNotes } from '@/lib/notes'
import type { Level } from '@/lib/progress'
import { alafasyUrl, refLabel } from '@/lib/quran'
import { requireAdmin, requireTeacher } from '@/server/auth-guard'
import { db } from '@/server/db'

// Server Actions call updateTag(CONTENT_TAG) after any change, so the public pages update at once.
export const CONTENT_TAG = 'content'

const topicOrder = [{ level: 'asc' as const }, { position: 'asc' as const }]

// ── Public: every topic and audio (no approval step), cached ───────────────────────────────────

export async function getPublicTopics() {
  'use cache'
  cacheTag(CONTENT_TAG)
  const topics = await db.topic.findMany({
    orderBy: topicOrder,
    select: { id: true, level: true, titleMs: true, titleEn: true, surahRange: true, notesMs: true },
  })
  // The list shows each hukum's Arabic name (its notes' Arabic heading), not the whole notes.
  return topics.map(({ notesMs, ...topic }) => ({ ...topic, titleAr: arabicHeading(notesMs) }))
}

export async function getPublicTopic(id: number) {
  'use cache'
  cacheTag(CONTENT_TAG)
  return db.topic.findFirst({
    where: { id },
    select: {
      id: true,
      level: true,
      titleMs: true,
      titleEn: true,
      surahRange: true,
      notesMs: true,
      notesEn: true,
      audio: {
        orderBy: { id: 'asc' },
        select: { id: true, title: true, url: true, surah: true, ayah: true },
      },
    },
  })
}

export async function getPublicAudio() {
  'use cache'
  cacheTag(CONTENT_TAG)
  return db.topic.findMany({
    where: { audio: { some: {} } },
    orderBy: topicOrder,
    select: {
      id: true,
      level: true,
      titleMs: true,
      titleEn: true,
      audio: {
        orderBy: { id: 'asc' },
        select: { id: true, title: true, url: true },
      },
    },
  })
}

// ── Staff: editing (changes go public at once) ────────────────────────────────────────────

export async function listTopicsForEditing() {
  await requireTeacher()
  return db.topic.findMany({
    orderBy: topicOrder,
    select: {
      id: true,
      level: true,
      titleMs: true,
      titleEn: true,
      notesMs: true,
      _count: { select: { audio: true } },
    },
  })
}

export async function getTopicForEditing(id: number) {
  await requireTeacher()
  return db.topic.findUnique({
    where: { id },
    include: {
      lastEditedBy: { select: { name: true } },
      audio: { orderBy: { id: 'asc' }, include: { lastEditedBy: { select: { name: true } } } },
    },
  })
}

export type TopicInput = {
  titleMs: string
  titleEn: string
  surahRange: string
  notesMs: string
  notesEn: string
}

// An edit shows publicly at once.
export async function updateTopic(id: number, input: TopicInput) {
  const user = await requireTeacher()
  await db.topic.updateMany({
    where: { id },
    data: {
      ...input,
      notesMs: cleanNotes(input.notesMs),
      notesEn: cleanNotes(input.notesEn),
      lastEditedById: user.id,
    },
  })
}

// Audio is linked from Alafasy's recitation, never uploaded (CLAUDE.md rule 9). It shows publicly at once.
export async function addAudio(topicId: number, surah: number, ayah: number | null) {
  const user = await requireTeacher()
  await db.modelAudio.create({
    data: { topicId, surah, ayah, title: refLabel(surah, ayah), url: alafasyUrl(surah, ayah), lastEditedById: user.id },
  })
}

export async function deleteAudio(id: number) {
  await requireTeacher()
  await db.modelAudio.deleteMany({ where: { id } })
}

// Admins shape the topic list while the module is unfinished (SPEC Decision 8).
export async function createTopic(level: Level, titleMs: string, titleEn: string, surahRange: string) {
  await requireAdmin()
  const last = await db.topic.findFirst({ where: { level }, orderBy: { position: 'desc' }, select: { position: true } })
  await db.topic.create({ data: { level, titleMs, titleEn, surahRange, position: (last?.position ?? 0) + 1 } })
}

export async function deleteTopic(id: number) {
  await requireAdmin()
  await db.topic.deleteMany({ where: { id } })
}
