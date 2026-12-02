import { z } from 'zod'

// Server-only variables. Add new ones here and to .env.example in the same PR.
export const serverEnvSchema = z.object({
  DATABASE_URL: z.url(),
  BETTER_AUTH_SECRET: z.string().min(32),
  // Unset on Vercel previews: the auth base URL then comes from the request host (see src/server/auth.ts).
  BETTER_AUTH_URL: z.url().optional(),
})

// Browser-safe variables (NEXT_PUBLIC_*).
export const publicEnvSchema = z.object({
  NEXT_PUBLIC_SITE_URL: z.url().optional(),
})
