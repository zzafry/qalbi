'use client'

import { useActionState } from 'react'
import { signIn } from './actions'

export function LoginForm() {
  const [error, action, pending] = useActionState(signIn, null)
  return (
    <form action={action} className="stack">
      <label>
        Email
        <input name="email" type="email" autoComplete="username" required />
      </label>
      <label>
        Password
        <input name="password" type="password" autoComplete="current-password" required />
      </label>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <button disabled={pending}>{pending ? 'Logging in…' : 'Log in'}</button>
    </form>
  )
}
