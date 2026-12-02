import 'server-only'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { cache } from 'react'
import { hasRole, type Role } from '@/lib/roles'
import { auth } from './auth'

// One session lookup per request, however many components and DAL functions ask.
export const getSession = cache(async () => auth.api.getSession({ headers: await headers() }))

async function requireRole(role: Role) {
  const session = await getSession()
  if (!session) redirect('/login')
  if (!hasRole(session.user.role, role)) redirect('/teacher')
  return session.user
}

// Call these in every teacher/admin page, Server Action and DAL function (CLAUDE.md, Architecture rule 3).
export const requireTeacher = () => requireRole('teacher')
export const requireAdmin = () => requireRole('admin')
