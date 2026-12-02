import { z } from 'zod'

// Server-only variables. Add new ones here and to .env.example in the same PR.
export const serverEnvSchema = z.object({
  DATABASE_URL: z.url(),
})

// Browser-safe variables (NEXT_PUBLIC_*).
export const publicEnvSchema = z.object({
  NEXT_PUBLIC_SITE_URL: z.url().optional(),
})
