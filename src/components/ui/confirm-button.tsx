'use client'

import { TriangleAlert } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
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

// "Are you sure?" pop-up for destructive form actions. Replaces window.confirm(), which is easy to tap through
// without reading and is blocked in some in-app browsers. Must sit inside the <form> it submits: the <dialog>
// stays in the form's DOM, so its confirm button submits that form.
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
  const messageId = useId()
  const dialog = useRef<HTMLDialogElement>(null)
  const cancel = useRef<HTMLButtonElement>(null)

  // Cancel gets focus, so a stray Enter or tap does nothing harmful.
  useEffect(() => {
    if (!open) return
    dialog.current?.showModal()
    cancel.current?.focus()
  }, [open])

  return (
    <>
      <button type="button" className={className} aria-label={rest['aria-label']} onClick={() => setOpen(true)}>
        {children}
      </button>
      {open && (
        <dialog
          ref={dialog}
          className="confirm-dialog"
          aria-labelledby={messageId}
          onClose={() => setOpen(false)}
          onClick={(e) => e.target === dialog.current && dialog.current.close()}
        >
          <TriangleAlert size={32} className="confirm-icon" aria-hidden />
          <p id={messageId}>{message}</p>
          <div className="row">
            <button ref={cancel} type="button" className="secondary pill" onClick={() => dialog.current?.close()}>
              {cancelLabel}
            </button>
            <SubmitButton className="danger pill" pendingLabel={pendingLabel}>
              {confirmLabel}
            </SubmitButton>
          </div>
        </dialog>
      )}
    </>
  )
}
