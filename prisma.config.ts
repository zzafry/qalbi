import { config } from 'dotenv'
import { defineConfig, env } from 'prisma/config'

// The Prisma CLI no longer loads env files itself. Locally the values live in .env.local; on Vercel they are real env vars.
config({ path: '.env.local', quiet: true })

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'tsx prisma/seed.ts',
  },
  // Migrations need Neon's direct (unpooled) connection.
  datasource: { url: env('DATABASE_URL_UNPOOLED') },
})
