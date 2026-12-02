import { z } from 'zod'
import { isValidRef } from '@/lib/quran'

const title = z.string().trim().min(1).max(150)
const surahRange = z.string().trim().max(150)

export const topicSchema = z.object({
  titleMs: title,
  titleEn: title,
  surahRange,
  // Sanitised in the DAL with the shared allow-list.
  notesMs: z.string().max(50_000),
  notesEn: z.string().max(50_000),
})

export const newTopicSchema = z.object({
  level: z.enum(['basic', 'intermediate', 'advanced']),
  titleMs: title,
  titleEn: title,
  surahRange,
})

// An empty ayah means the whole surah.
export const audioSchema = z
  .object({
    topicId: z.coerce.number().int().positive(),
    surah: z.coerce.number().int(),
    ayah: z.preprocess((v) => (v === '' || v == null ? null : v), z.coerce.number().int().nullable()),
  })
  .refine(({ surah, ayah }) => isValidRef(surah, ayah))
