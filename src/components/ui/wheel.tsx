'use client'

import { useEffect, useRef } from 'react'

const ITEM = 44 // px height of one row; keep in sync with .wheel-item in globals.css

type Option = { value: number; label: string }
type Props = { label: string; options: Option[]; value: number; onChange: (value: number) => void }

// Phone-style scroll wheel: drag or scroll and it snaps to a row. Also works with the mouse (drag), the mouse wheel,
// tapping a row, and the keyboard (arrow keys, Page Up/Down, Home/End) as an ARIA spinbutton.
export function Wheel({ label, options, value, onChange }: Props) {
  const box = useRef<HTMLDivElement>(null)
  const settle = useRef<ReturnType<typeof setTimeout> | null>(null)
  const drag = useRef<{ y: number; top: number } | null>(null)
  const index = Math.max(
    0,
    options.findIndex((o) => o.value === value),
  )

  // Keep the wheel on the selected row when the value or the list changes from outside.
  useEffect(() => {
    const el = box.current
    if (el && Math.round(el.scrollTop / ITEM) !== index) el.scrollTo({ top: index * ITEM })
  }, [index, options.length])

  function pick(i: number, smooth = true) {
    const clamped = Math.min(options.length - 1, Math.max(0, i))
    box.current?.scrollTo({ top: clamped * ITEM, behavior: smooth ? 'smooth' : 'auto' })
    if (options[clamped].value !== value) onChange(options[clamped].value)
  }

  function onScroll() {
    if (settle.current) clearTimeout(settle.current)
    settle.current = setTimeout(() => {
      const el = box.current
      if (!el || drag.current) return
      const i = Math.min(options.length - 1, Math.max(0, Math.round(el.scrollTop / ITEM)))
      if (options[i].value !== value) onChange(options[i].value)
    }, 90)
  }

  function onKeyDown(e: React.KeyboardEvent) {
    const step = { ArrowDown: 1, ArrowUp: -1, PageDown: 10, PageUp: -10 }[e.key]
    if (step) pick(index + step)
    else if (e.key === 'Home') pick(0)
    else if (e.key === 'End') pick(options.length - 1)
    else return
    e.preventDefault()
  }

  return (
    <div className="wheel-col">
      <span className="wheel-label" aria-hidden>
        {label}
      </span>
      <div className="wheel">
        <div
          ref={box}
          className="wheel-scroll"
          role="spinbutton"
          tabIndex={0}
          aria-label={label}
          aria-valuenow={value}
          aria-valuetext={options[index]?.label}
          aria-valuemin={options[0]?.value}
          aria-valuemax={options[options.length - 1]?.value}
          onScroll={onScroll}
          onKeyDown={onKeyDown}
          onPointerDown={(e) => {
            if (e.pointerType !== 'mouse' || !box.current) return // touch scrolls natively
            drag.current = { y: e.clientY, top: box.current.scrollTop }
            box.current.setPointerCapture(e.pointerId)
            box.current.classList.add('dragging')
          }}
          onPointerMove={(e) => {
            if (drag.current && box.current) box.current.scrollTop = drag.current.top - (e.clientY - drag.current.y)
          }}
          onPointerUp={(e) => {
            if (!drag.current || !box.current) return
            const moved = Math.abs(e.clientY - drag.current.y) > 4
            drag.current = null
            box.current.classList.remove('dragging')
            if (moved) pick(Math.round(box.current.scrollTop / ITEM))
          }}
        >
          {options.map((o, i) => (
            <div
              key={o.value}
              className={`wheel-item${i === index ? ' selected' : ''}`}
              onClick={() => pick(i)}
              aria-hidden
            >
              {o.label}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
