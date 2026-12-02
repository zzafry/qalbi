'use server'

import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { loginSchema } from '@/lib/validation/login'
import { auth } from '@/server/auth'

export type LoginResult = { ok: false; error: 'loginFailed' } | null

export async function logIn(_: LoginResult, form: FormData): Promise<LoginResult> {
  const parsed = loginSchema.safeParse({ email: form.get('email'), password: form.get('password') })
  if (!parsed.success) return { ok: false, error: 'loginFailed' }
  try {
    await auth.api.signInEmail({ body: parsed.data, headers: await headers() })
  } catch {
    // Same message for a wrong email and a wrong password.
    return { ok: false, error: 'loginFailed' }
  }
  redirect('/teacher')
}

export async function logOut() {
  await auth.api.signOut({ headers: await headers() })
  redirect('/login')
}
