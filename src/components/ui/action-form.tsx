'use client'

import { useActionState } from 'react'
import type { ActionResult } from '@/lib/action-result'

type Props = Omit<React.ComponentProps<'form'>, 'action'> & {
  action: (previous: ActionResult | null, form: FormData) => Promise<ActionResult>
}

// A form for a Server Action that returns ActionResult. Shows the error under the fields.
export function ActionForm({ action, children, ...rest }: Props) {
  const [result, formAction] = useActionState(action, null)
  return (
    <form action={formAction} {...rest}>
      {children}
      {result?.ok === false && (
        <p className="error" role="alert">
          {result.error}
        </p>
      )}
    </form>
  )
}
