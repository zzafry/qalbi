import { publicEnvSchema } from './env-schema'

// NEXT_PUBLIC_* values are inlined at build time, so each one is read by its full name.
export const publicEnv = publicEnvSchema.parse({
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL || undefined,
})
