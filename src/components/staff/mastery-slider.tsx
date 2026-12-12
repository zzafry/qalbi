'use client'

import { useEffect, useRef, useState } from 'react'

// Drag 1-10 to rate mastery. Until the teacher drags it, nothing is sent, so an untouched slider never saves a made-up 5.
// It saves itself a moment after the teacher stops dragging, so they don't have to press Save.
export function MasterySlider({ saved, label, notRated }: { saved: number | null; label: string; notRated: string }) {
  const [value, setValue] = useState<number | null>(saved)
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => {
    if (value === null || value === saved) return
    const timer = setTimeout(() => input.current?.form?.requestSubmit(), 600)
    return () => clearTimeout(timer)
  }, [value, saved])
  return (
    <label className="mastery">
      <span className="mastery-head">
        {label}
        <output>{value ?? notRated}</output>
      </span>
      <input
        ref={input}
        type="range"
        min={1}
        max={10}
        step={1}
        value={value ?? 5}
        data-unset={value === null ? '' : undefined}
        onChange={(e) => setValue(Number(e.target.value))}
        onClick={(e) => setValue(Number(e.currentTarget.value))}
      />
      <input type="hidden" name="mastery" value={value ?? ''} />
      <span className="mastery-scale" aria-hidden>
        <span>1</span>
        <span>10</span>
      </span>
    </label>
  )
}
