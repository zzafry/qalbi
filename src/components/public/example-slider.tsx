'use client'

import { useEffect, useRef } from 'react'

type Labels = { previous: string; next: string }

// Turns each list of examples in the notes into a slider: one example at a time, ‹ › on its sides and a dot per
// example under it. The notes HTML comes from the server, so this only adds the controls around it; without
// JavaScript (and when printing) every example simply shows. ← / → and a presentation clicker move the slider that is
// on screen.
export function ExampleSliders({ labels, children }: { labels: Labels; children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null)

  // Runs after every render: React replaces the notes when the ayah text streams in, and the new list needs controls.
  useEffect(() => {
    root.current?.querySelectorAll<HTMLUListElement>('ul:has(> li.example)').forEach((list) => {
      if (list.parentElement?.classList.contains('example-slider')) return
      const items = [...list.querySelectorAll<HTMLLIElement>(':scope > li.example')]
      if (items.length < 2) return

      const slider = document.createElement('div')
      slider.className = 'example-slider'
      list.before(slider)
      const button = (label: string, text: string, step: number) => {
        const b = document.createElement('button')
        b.type = 'button'
        b.className = 'slider-arrow'
        b.setAttribute('aria-label', label)
        b.textContent = text
        b.addEventListener('click', () => show(current + step))
        return b
      }
      const prev = button(labels.previous, '‹', -1)
      const next = button(labels.next, '›', 1)
      const dots = document.createElement('div')
      dots.className = 'slider-dots'
      const dotButtons = items.map((_, i) => {
        const d = document.createElement('button')
        d.type = 'button'
        d.setAttribute('aria-label', `${i + 1} / ${items.length}`)
        d.addEventListener('click', () => show(i))
        dots.append(d)
        return d
      })
      slider.append(prev, list, next, dots)

      let current = 0
      function show(i: number) {
        current = Math.min(items.length - 1, Math.max(0, i))
        items.forEach((li, n) => li.toggleAttribute('data-hidden', n !== current))
        dotButtons.forEach((d, n) => d.toggleAttribute('aria-current', n === current))
        prev.disabled = current === 0
        next.disabled = current === items.length - 1
        // Stop the recitation of the example that was left.
        root.current?.querySelector<HTMLButtonElement>('button[data-ayah][data-playing]')?.click()
      }
      ;(slider as HTMLDivElement & { step?: (s: number) => void }).step = (s) => show(current + s)
      show(0)
    })
  })

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const step = ['ArrowRight', 'PageDown'].includes(e.key) ? 1 : ['ArrowLeft', 'PageUp'].includes(e.key) ? -1 : 0
      if (!step || (e.target instanceof HTMLElement && e.target.closest('input, textarea, select'))) return
      // The slider nearest the middle of the screen, if one is in view.
      const sliders = [...(root.current?.querySelectorAll<HTMLElement>('.example-slider') ?? [])]
      const middle = window.innerHeight / 2
      const onScreen = sliders
        .map((s) => ({ s, r: s.getBoundingClientRect() }))
        .filter(({ r }) => r.bottom > 0 && r.top < window.innerHeight)
        .sort((a, b) => Math.abs(a.r.top + a.r.height / 2 - middle) - Math.abs(b.r.top + b.r.height / 2 - middle))[0]
      if (!onScreen) return
      e.preventDefault()
      ;(onScreen.s as HTMLElement & { step?: (s: number) => void }).step?.(step)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return <div ref={root}>{children}</div>
}
