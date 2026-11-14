'use client'

import { useSyncExternalStore } from 'react'
import type { Strings } from '@/lib/strings'

const KEY = 'qalbi-install-guide-seen'
const listeners = new Set<() => void>()

function hidden() {
  try {
    return localStorage.getItem(KEY) === '1' || matchMedia('(display-mode: standalone)').matches
  } catch {
    return false
  }
}

// P10: one-time "Add to home screen" guide, hidden once dismissed or when already opened from the home screen.
export function InstallGuide({ t }: { t: Pick<Strings, 'installTitle' | 'installAndroid' | 'installIos' | 'installDismiss'> }) {
  const isHidden = useSyncExternalStore(
    (cb) => (listeners.add(cb), () => listeners.delete(cb)),
    hidden,
    () => true,
  )
  if (isHidden) return null
  return (
    <aside className="card no-print">
      <h2>{t.installTitle}</h2>
      <p>{t.installAndroid}</p>
      <p>{t.installIos}</p>
      <button
        onClick={() => {
          try {
            localStorage.setItem(KEY, '1')
          } catch {}
          listeners.forEach((cb) => cb())
        }}
      >
        {t.installDismiss}
      </button>
    </aside>
  )
}
