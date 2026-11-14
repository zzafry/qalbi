'use client'

export function ConfirmSubmit({ message, children }: { message: string; children: React.ReactNode }) {
  return (
    <button className="danger pill" onClick={(e) => !confirm(message) && e.preventDefault()}>
      {children}
    </button>
  )
}
