'use client'

import { LoaderCircle } from 'lucide-react'
import { useFormStatus } from 'react-dom'

type Props = React.ComponentProps<'button'> & { pendingLabel: string }

// Server-action button that shows "please wait" and blocks a second tap while the form is sending.
export function SubmitButton({ pendingLabel, children, disabled, ...rest }: Props) {
  const { pending } = useFormStatus()
  return (
    <button {...rest} disabled={pending || disabled} aria-busy={pending || undefined}>
      {pending ? (
        <>
          <LoaderCircle size={26} className="spin" aria-hidden /> {pendingLabel}
        </>
      ) : (
        children
      )}
    </button>
  )
}
