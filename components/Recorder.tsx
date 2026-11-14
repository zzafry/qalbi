'use client'

import { useRef, useState } from 'react'
import type { Strings } from '@/lib/strings'

const MAX_MS = 3 * 60 * 1000 // SPEC Decision 4: 3-minute cap

type Props = {
  t: Pick<Strings, 'record' | 'stop' | 'recordAgain' | 'maxLength' | 'micFailed' | 'uploadInstead'>
  onChange: (audio: Blob | null) => void
}

// MediaRecorder at ~32 kbps speech quality; falls back to the phone's own voice recorder via a file input.
export function Recorder({ t, onChange }: Props) {
  const [state, setState] = useState<'idle' | 'recording' | 'done' | 'failed'>('idle')
  const [url, setUrl] = useState<string | null>(null)
  const recorder = useRef<MediaRecorder | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  function done(audio: Blob) {
    setUrl(URL.createObjectURL(audio))
    setState('done')
    onChange(audio)
  }

  async function start() {
    onChange(null)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const rec = new MediaRecorder(stream, { audioBitsPerSecond: 32000 })
      const chunks: Blob[] = []
      rec.ondataavailable = (e) => chunks.push(e.data)
      rec.onstop = () => {
        clearTimeout(timer.current)
        stream.getTracks().forEach((track) => track.stop())
        done(new Blob(chunks, { type: rec.mimeType || 'audio/webm' }))
      }
      rec.start()
      recorder.current = rec
      timer.current = setTimeout(() => rec.stop(), MAX_MS)
      setState('recording')
    } catch {
      setState('failed')
    }
  }

  if (state === 'failed') {
    return (
      <div className="stack">
        <p className="error">{t.micFailed}</p>
        <label className="button secondary">
          {t.uploadInstead}
          <input
            type="file"
            accept="audio/*"
            capture
            className="visually-hidden"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) done(file)
            }}
          />
        </label>
        {url && <audio controls src={url} />}
      </div>
    )
  }

  return (
    <div className="stack">
      {state === 'recording' ? (
        <button type="button" className="big danger" onClick={() => recorder.current?.stop()}>
          {t.stop}
        </button>
      ) : (
        <button type="button" className={state === 'done' ? 'secondary' : 'big'} onClick={start}>
          {state === 'done' ? t.recordAgain : t.record}
        </button>
      )}
      <p className="muted">{t.maxLength}</p>
      {state === 'done' && url && <audio controls src={url} />}
    </div>
  )
}
