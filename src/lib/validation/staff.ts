import { z } from 'zod'

export const passwordSchema = z.string().min(12).max(128)

export const staffSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.email().trim().toLowerCase().max(254),
  role: z.enum(['teacher', 'admin']),
  password: passwordSchema,
})

export type StaffInput = z.infer<typeof staffSchema>
