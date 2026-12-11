'use client'

import { useActionState } from 'react'
import { SubmitButton } from '@/components/ui/submit-button'
import type { Strings } from '@/lib/strings'
import { logIn } from './actions'
import { LoginPending } from './login-pending'

export function LoginForm({ t }: { t: Strings }) {
  const [result, action] = useActionState(logIn, null)
  return (
    <form action={action} className="stack">
      <label>
        {t.email}
        <input name="email" type="email" autoComplete="username" required />
      </label>
      <label>
        {t.password}
        <input name="password" type="password" autoComplete="current-password" required />
      </label>
      {result?.ok === false && (
        <p className="error" role="alert">
          {t[result.error]}
        </p>
      )}
      <SubmitButton className="big" pendingLabel={t.loggingIn}>
        {t.logIn}
      </SubmitButton>
      <LoginPending label={t.loggingIn} />
    </form>
  )
}
