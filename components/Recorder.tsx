'use client'

import { Mic, RotateCcw, Square, Upload } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { AudioPlayer } from '@/components/AudioPlayer'
import type { Strings } from '@/lib/strings'

const MAX_MS = 3 * 60 * 1000 // SPEC Decision 4: 3-minute cap

type Props = {
  t: Pick<Strings, 'record' | 'recording' | 'recordAgain' | 'maxLength' | 'micFailed' | 'uploadInstead' | 'play' | 'pause' | 'replay'>
  onChange: (audio: Blob | null) => void
}

const clock = (ms: number) => `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}`

// MediaRecorder at ~32 kbps speech quality; falls back to the phone's own voice recorder via a file input.
export function Recorder({ t, onChange }: Props) {
  const [state, setState] = useState<'idle' | 'recording' | 'done' | 'failed'>('idle')
  const [url, setUrl] = useState<string | null>(null)
  const [elapsed, setElapsed] = useState(0)
  const recorder = useRef<MediaRecorder | null>(null)
  const started = useRef(0)

  useEffect(() => {
    if (state !== 'recording') return
    const tick = setInterval(() => {
      const ms = Date.now() - started.current
      setElapsed(ms)
      if (ms >= MAX_MS) recorder.current?.stop()
    }, 250)
    return () => clearInterval(tick)
  }, [state])

  useEffect(() => () => void (url && URL.revokeObjectURL(url)), [url])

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
        stream.getTracks().forEach((track) => track.stop())
        done(new Blob(chunks, { type: rec.mimeType || 'audio/webm' }))
      }
      rec.start()
      recorder.current = rec
      started.current = Date.now()
      setElapsed(0)
      setState('recording')
    } catch {
      setState('failed')
    }
  }

  if (state === 'failed') {
    return (
      <div className="card stack">
        <p className="error">{t.micFailed}</p>
        <label className="button secondary">
          <Upload size={24} aria-hidden /> {t.uploadInstead}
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
        {url && <AudioPlayer src={url} label={t.recordAgain} t={t} />}
      </div>
    )
  }

  if (state === 'done' && url) {
    return (
      <div className="card stack">
        <AudioPlayer src={url} label={t.record} t={t} />
        <button type="button" className="secondary" onClick={start}>
          <RotateCcw size={22} aria-hidden /> {t.recordAgain}
        </button>
      </div>
    )
  }

  const recording = state === 'recording'
  return (
    <div className="card stack center">
      <button
        type="button"
        className={recording ? 'mic recording' : 'mic'}
        onClick={recording ? () => recorder.current?.stop() : start}
        aria-label={recording ? t.recording : t.record}
      >
        {recording ? <Square size={56} fill="currentColor" aria-hidden /> : <Mic size={64} aria-hidden />}
      </button>
      <p className="timer" aria-live="off">
        {clock(elapsed)} <span className="muted small">/ 3:00</span>
      </p>
      <p className="lead">{recording ? t.recording : t.record}</p>
      <p className="muted small">{t.maxLength}</p>
    </div>
  )
}
