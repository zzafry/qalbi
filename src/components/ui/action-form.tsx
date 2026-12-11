'use client'

import { useActionState, useEffect } from 'react'
import type { ActionResult } from '@/lib/action-result'

type Props = Omit<React.ComponentProps<'form'>, 'action'> & {
  action: (previous: ActionResult | null, form: FormData) => Promise<ActionResult>
  // Runs after each successful save, e.g. to close an edit panel.
  onSuccess?: () => void
}

// A form for a Server Action that returns ActionResult. Shows the error under the fields.
export function ActionForm({ action, onSuccess, children, ...rest }: Props) {
  const [result, formAction] = useActionState(action, null)
  useEffect(() => {
    if (result?.ok) onSuccess?.()
  }, [result, onSuccess])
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
