'use client'

import { useEffect } from 'react'

const FAST = 2.5 // playback speed once the page has loaded

// Lets the splash play while the page loads, plays it faster once loading is done, then fades it out.
export function SplashController() {
  useEffect(() => {
    const splash = document.getElementById('splash')
    if (!splash || document.documentElement.classList.contains('no-splash')) {
      splash?.classList.add('splash-gone')
      return
    }
    try {
      sessionStorage.setItem('qalbi-splash', '1')
    } catch {}

    const animations = [...splash.querySelectorAll('path')].flatMap((path) => path.getAnimations())
    const loaded =
      document.readyState === 'complete'
        ? Promise.resolve()
        : new Promise<void>((resolve) => window.addEventListener('load', () => resolve(), { once: true }))
    void loaded.then(() => animations.forEach((animation) => (animation.playbackRate = FAST)))

    let cancelled = false
    void Promise.all([loaded, ...animations.map((animation) => animation.finished)])
      .catch(() => undefined)
      .then(() => {
        if (cancelled) return
        splash.classList.add('splash-out')
        window.setTimeout(() => splash.classList.add('splash-gone'), 350)
      })
    return () => {
      cancelled = true
    }
  }, [])
  return null
}
