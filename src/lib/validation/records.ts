import { z } from 'zod'

// An optional free-text note. Empty becomes null.
export const noteSchema = z
  .string()
  .trim()
  .max(500)
  .transform((v) => v || null)

// A 1-10 mastery rating from the slider. Empty (not rated yet) becomes null.
export const masterySchema = z.preprocess(
  (v) => (v === '' || v == null ? null : v),
  z.coerce.number().int().min(1).max(10).nullable(),
)

export const activitySchema = z.enum(['qalbi_intro', 'hearing', 'sight', 'touch', 'smell', 'group_recitation'])

export const levelSchema = z.enum(['basic', 'intermediate', 'advanced'])

export const decisionSchema = z.enum(['proficient', 'further_practice', 'individual_guidance'])

export const teachingSessionSchema = z.enum(['teaching1', 'teaching2', 'teaching3'])

export const assessmentKindSchema = z.enum(['pre', 'post'])

// An unticked checkbox sends nothing, a ticked one sends 'on'.
export const checkboxSchema = z.preprocess((v) => v === 'on', z.boolean())

export const criterionSchema = z.object({
  nameMs: z.string().trim().min(1).max(100),
  nameEn: z.string().trim().min(1).max(100),
  maxScore: z.coerce.number().int().min(2).max(10),
  position: z.coerce.number().int().min(0).max(999),
  active: checkboxSchema,
})

export type CriterionInput = z.infer<typeof criterionSchema>
