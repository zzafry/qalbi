import { z } from 'zod'
import { klDate } from '@/lib/dates'

export const idSchema = z.coerce.number().int().positive()

// A <select> sends '' for "no group".
const groupIdSchema = z.preprocess((v) => (v === '' || v == null ? null : v), idSchema.nullable())

export const groupSchema = z.object({ name: z.string().trim().min(1).max(40) })

export const childSchema = z.object({
  name: z.string().trim().min(1).max(100),
  guardianName: z.string().trim().min(1).max(100),
  // Consent is recorded before registering, so it can't be in the future.
  consentDate: z.iso.date().refine((date) => date <= klDate()),
  groupId: groupIdSchema,
})

export const childGroupSchema = z.object({ id: idSchema, groupId: groupIdSchema })

export type ChildInput = z.infer<typeof childSchema>
