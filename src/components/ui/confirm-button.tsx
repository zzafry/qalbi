'use client'

import { useEffect, useRef, useState } from 'react'
import { SubmitButton } from '@/components/ui/submit-button'

type Props = {
  children: React.ReactNode
  message: string
  confirmLabel: string
  pendingLabel?: string
  cancelLabel?: string
  className?: string
  'aria-label'?: string
}

// In-page "are you sure?" step for destructive form actions. Replaces window.confirm(), which is easy to tap
// through without reading and is blocked in some in-app browsers. Must sit inside the <form> it submits.
export function ConfirmButton({
  children,
  message,
  confirmLabel,
  pendingLabel = 'Working…',
  cancelLabel = 'Cancel',
  className = 'secondary pill',
  ...rest
}: Props) {
  const [open, setOpen] = useState(false)
  const cancel = useRef<HTMLButtonElement>(null)

  // Cancel gets focus, so a stray Enter or tap does nothing harmful.
  useEffect(() => {
    if (open) cancel.current?.focus()
  }, [open])

  if (!open) {
    return (
      <button type="button" className={className} aria-label={rest['aria-label']} onClick={() => setOpen(true)}>
        {children}
      </button>
    )
  }

  return (
    <div className="confirm-box" role="alert">
      <p>{message}</p>
      <div className="row">
        <SubmitButton className="danger pill" pendingLabel={pendingLabel}>
          {confirmLabel}
        </SubmitButton>
        <button ref={cancel} type="button" className="secondary pill" onClick={() => setOpen(false)}>
          {cancelLabel}
        </button>
      </div>
    </div>
  )
}
