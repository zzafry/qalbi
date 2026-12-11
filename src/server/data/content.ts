import 'server-only'
import { cacheTag } from 'next/cache'
import { canApprove } from '@/lib/content'
import { cleanNotes, notesAreEmpty } from '@/lib/notes'
import type { Level } from '@/lib/progress'
import { alafasyUrl, refLabel } from '@/lib/quran'
import { requireAdmin, requireTeacher } from '@/server/auth-guard'
import { db } from '@/server/db'

// Server Actions call updateTag(CONTENT_TAG) after any change, so the public pages update at once.
export const CONTENT_TAG = 'content'

const topicOrder = [{ level: 'asc' as const }, { position: 'asc' as const }]

// ── Public: approved content only, cached ───────────────────────────────────

export async function getPublicTopics() {
  'use cache'
  cacheTag(CONTENT_TAG)
  return db.topic.findMany({
    where: { approvedAt: { not: null } },
    orderBy: topicOrder,
    select: { id: true, level: true, titleMs: true, titleEn: true, surahRange: true },
  })
}

export async function getPublicTopic(id: number) {
  'use cache'
  cacheTag(CONTENT_TAG)
  return db.topic.findFirst({
    where: { id, approvedAt: { not: null } },
    select: {
      id: true,
      level: true,
      titleMs: true,
      titleEn: true,
      surahRange: true,
      notesMs: true,
      notesEn: true,
      audio: {
        where: { approvedAt: { not: null } },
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
    where: { audio: { some: { approvedAt: { not: null } } } },
    orderBy: topicOrder,
    select: {
      id: true,
      level: true,
      titleMs: true,
      titleEn: true,
      audio: {
        where: { approvedAt: { not: null } },
        orderBy: { id: 'asc' },
        select: { id: true, title: true, url: true },
      },
    },
  })
}

// ── Staff: editing and approving ────────────────────────────────────────────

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
      approvedAt: true,
      audio: { select: { approvedAt: true } },
    },
  })
}

export async function getTopicForEditing(id: number) {
  await requireTeacher()
  return db.topic.findUnique({
    where: { id },
    include: {
      lastEditedBy: { select: { name: true } },
      approvedBy: { select: { name: true } },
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

// Any edit needs approving again, by someone else.
export async function updateTopic(id: number, input: TopicInput) {
  const user = await requireTeacher()
  await db.topic.updateMany({
    where: { id },
    data: {
      ...input,
      notesMs: cleanNotes(input.notesMs),
      notesEn: cleanNotes(input.notesEn),
      lastEditedById: user.id,
      approvedAt: null,
      approvedById: null,
    },
  })
}

export async function approveTopic(id: number): Promise<'ok' | 'ownEdit' | 'empty'> {
  const user = await requireTeacher()
  const topic = await db.topic.findUnique({
    where: { id },
    select: { approvedAt: true, lastEditedById: true, notesMs: true },
  })
  if (!topic || notesAreEmpty(topic.notesMs)) return 'empty'
  if (topic.approvedAt) return 'ok' // a second tap
  if (!canApprove(topic, user.id)) return 'ownEdit'
  await db.topic.updateMany({
    where: { id, approvedAt: null },
    data: { approvedAt: new Date(), approvedById: user.id },
  })
  return 'ok'
}

// Audio is linked from Alafasy's recitation, never uploaded (CLAUDE.md rule 9). New audio waits for approval.
export async function addAudio(topicId: number, surah: number, ayah: number | null) {
  const user = await requireTeacher()
  await db.modelAudio.create({
    data: { topicId, surah, ayah, title: refLabel(surah, ayah), url: alafasyUrl(surah, ayah), lastEditedById: user.id },
  })
}

export async function approveAudio(id: number): Promise<'ok' | 'ownEdit'> {
  const user = await requireTeacher()
  const audio = await db.modelAudio.findUnique({ where: { id }, select: { approvedAt: true, lastEditedById: true } })
  if (!audio || audio.approvedAt) return 'ok' // deleted meanwhile, or a second tap
  if (!canApprove(audio, user.id)) return 'ownEdit'
  await db.modelAudio.updateMany({
    where: { id, approvedAt: null },
    data: { approvedAt: new Date(), approvedById: user.id },
  })
  return 'ok'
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
