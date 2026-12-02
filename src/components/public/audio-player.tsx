'use client'

import { Pause, Play, RotateCcw } from 'lucide-react'
import { useRef, useState } from 'react'
import type { Strings } from '@/lib/strings'

type Props = { src: string; label: string; t: Pick<Strings, 'play' | 'pause' | 'replay'> }

const clock = (s: number) =>
  Number.isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s) % 60).padStart(2, '0')}` : '–:––'

// Large play/pause and replay buttons instead of the tiny native controls, which are hard for elderly users to hit.
export function AudioPlayer({ src, label, t }: Props) {
  const audio = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  const [time, setTime] = useState(0)
  const [duration, setDuration] = useState(NaN)

  function toggle() {
    const el = audio.current
    if (!el) return
    if (el.paused) void el.play().catch(() => setPlaying(false))
    else el.pause()
  }

  function replay() {
    const el = audio.current
    if (!el) return
    el.currentTime = 0
    void el.play().catch(() => setPlaying(false))
  }

  return (
    <div className="player">
      <audio
        ref={audio}
        src={src}
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onDurationChange={(e) => setDuration(e.currentTarget.duration)}
      />
      <button
        type="button"
        className={playing ? 'play playing' : 'play'}
        onClick={toggle}
        aria-label={`${playing ? t.pause : t.play}: ${label}`}
      >
        {playing ? (
          <Pause size={34} fill="currentColor" aria-hidden />
        ) : (
          <Play size={34} fill="currentColor" aria-hidden />
        )}
      </button>
      <div className="player-track">
        <input
          type="range"
          min={0}
          max={Number.isFinite(duration) ? duration : 0}
          step={1}
          value={time}
          aria-label={label}
          aria-valuetext={`${clock(time)} / ${clock(duration)}`}
          onChange={(e) => {
            if (audio.current) audio.current.currentTime = Number(e.target.value)
          }}
        />
        <span className="player-time">
          {clock(time)} / {clock(duration)}
        </span>
      </div>
      <button type="button" className="secondary replay" onClick={replay} aria-label={`${t.replay}: ${label}`}>
        <RotateCcw size={26} aria-hidden />
      </button>
    </div>
  )
}
