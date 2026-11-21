'use client'

import { CheckCheck } from 'lucide-react'

// Ticks every checkbox in the same form whose name starts with `prefix` (e.g. attendance "present_…").
export function CheckAllButton({ prefix, children }: { prefix: string; children: React.ReactNode }) {
  return (
    <button
      type="button"
      className="secondary"
      onClick={(e) => {
        e.currentTarget.form
          ?.querySelectorAll<HTMLInputElement>(`input[type='checkbox'][name^='${prefix}']`)
          .forEach((box) => (box.checked = true))
      }}
    >
      <CheckCheck size={22} aria-hidden /> {children}
    </button>
  )
}
