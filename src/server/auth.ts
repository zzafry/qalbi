import 'server-only'
import { betterAuth } from 'better-auth'
import { prismaAdapter } from 'better-auth/adapters/prisma'
import { nextCookies } from 'better-auth/next-js'
import { env } from '@/config/env'
import { db } from './db'

export const auth = betterAuth({
  database: prismaAdapter(db, { provider: 'postgresql' }),
  secret: env.BETTER_AUTH_SECRET,
  // Previews have a different URL per branch and deploy, so trust only this project's preview hosts there.
  baseURL: env.BETTER_AUTH_URL ?? { allowedHosts: ['qalbi-*-zafry.vercel.app'], protocol: 'https' },
  // Admins create staff accounts on the server, so nobody can sign up.
  emailAndPassword: { enabled: true, disableSignUp: true, minPasswordLength: 12 },
  user: {
    additionalFields: { role: { type: ['teacher', 'admin'], required: true, defaultValue: 'teacher', input: false } },
  },
  plugins: [nextCookies()], // must stay last
})
