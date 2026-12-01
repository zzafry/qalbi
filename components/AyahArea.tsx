'use client'

import { useEffect, useRef } from 'react'
import { alafasyUrl, parseRef } from '@/lib/quran'

// Makes the ▶ ayah buttons inside formatted notes play Alafasy's recitation. One shared player: tapping another
// button switches to it; tapping the playing one stops it.
export function AyahArea({ children }: { children: React.ReactNode }) {
  const audio = useRef<HTMLAudioElement | null>(null)
  const current = useRef<HTMLButtonElement | null>(null)

  useEffect(() => () => audio.current?.pause(), [])

  function stop() {
    audio.current?.pause()
    current.current?.removeAttribute('data-playing')
    current.current = null
  }

  function onClick(e: React.MouseEvent) {
    const button = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-ayah]')
    const ref = button && parseRef(button.dataset.ayah ?? '')
    if (!button || !ref) return
    const same = current.current === button
    stop()
    if (same) return
    const el = (audio.current ??= new Audio())
    el.src = alafasyUrl(ref.surah, ref.ayah)
    el.onended = stop
    current.current = button
    button.setAttribute('data-playing', '')
    void el.play().catch(stop)
  }

  return <div onClick={onClick}>{children}</div>
}
