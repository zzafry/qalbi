'use client'

import { EllipsisVertical, Share, SquarePlus, X } from 'lucide-react'
import { useState, useSyncExternalStore } from 'react'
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

const isIos = () => /iPhone|iPad|iPod/.test(navigator.userAgent)

// P10: one-time guide with step pictures, hidden once dismissed or when opened from the home screen.
export function InstallGuide({ t }: { t: Strings }) {
  const isHidden = useSyncExternalStore((cb) => (listeners.add(cb), () => listeners.delete(cb)), hidden, () => true)
  const ios = useSyncExternalStore(() => () => {}, isIos, () => false)
  const [choice, setChoice] = useState<'android' | 'ios' | null>(null)
  if (isHidden) return null
  const platform = choice ?? (ios ? 'ios' : 'android')

  const steps =
    platform === 'ios'
      ? [
          { icon: <Share size={26} />, pos: 'bottom', text: t.installI1 },
          { icon: <SquarePlus size={26} />, pos: '', text: t.installI2 },
          { icon: <strong>+</strong>, pos: '', text: t.installI3 },
        ]
      : [
          { icon: <EllipsisVertical size={26} />, pos: 'top', text: t.installA1 },
          { icon: <SquarePlus size={26} />, pos: '', text: t.installA2 },
          { icon: <strong>+</strong>, pos: '', text: t.installA3 },
        ]

  function dismiss() {
    try {
      localStorage.setItem(KEY, '1')
    } catch {}
    listeners.forEach((cb) => cb())
  }

  return (
    <aside className="card gold stack no-print" aria-labelledby="install-title">
      <div className="row between">
        <h2 id="install-title">{t.installTitle}</h2>
        <button className="secondary pill" onClick={dismiss} aria-label={t.installDismiss}>
          <X size={20} aria-hidden />
        </button>
      </div>
      <p>{t.installIntro}</p>
      <div className="tabs" role="group">
        <button className="secondary" aria-pressed={platform === 'android'} onClick={() => setChoice('android')}>
          {t.installAndroidTab}
        </button>
        <button className="secondary" aria-pressed={platform === 'ios'} onClick={() => setChoice('ios')}>
          {t.installIosTab}
        </button>
      </div>
      <ol className="phone-steps" style={{ listStyle: 'none', padding: 0, margin: 0 }}>
        {steps.map((s, i) => (
          <li key={i} className="phone-step">
            <div className={`phone ${s.pos}`} aria-hidden>
              <span className="hl">{s.icon}</span>
            </div>
            <span>
              {i + 1}. {s.text}
            </span>
          </li>
        ))}
      </ol>
      <button onClick={dismiss}>{t.installDismiss}</button>
    </aside>
  )
}
