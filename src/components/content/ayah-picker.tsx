'use client'

import { Pause, Play } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Wheel } from '@/components/ui/wheel'
import { alafasyUrl, refLabel, SURAHS, surah } from '@/lib/quran'

const WHOLE = 0 // "whole surah" row on the ayah wheel

type Props = {
  surah: number
  ayah: number | null // null = whole surah
  onChange: (surah: number, ayah: number | null) => void
  allowWhole?: boolean
}

// Surah + ayah scroll wheels with a preview button, so staff hear the exact Alafasy audio before saving it.
export function AyahPicker({ surah: s, ayah, onChange, allowWhole = false }: Props) {
  const surahOptions = useMemo(() => SURAHS.map((x) => ({ value: x.number, label: `${x.number}. ${x.name}` })), [])
  const ayahOptions = useMemo(() => {
    const count = surah(s)?.ayahs ?? 1
    const rows = Array.from({ length: count }, (_, i) => ({ value: i + 1, label: `Ayat ${i + 1}` }))
    return allowWhole ? [{ value: WHOLE, label: 'Whole surah' }, ...rows] : rows
  }, [s, allowWhole])

  const [playing, setPlaying] = useState(false)
  const audio = useRef<HTMLAudioElement | null>(null)
  useEffect(() => () => audio.current?.pause(), [])

  // Moving a wheel stops the preview, so it never plays a different ayah than the one shown.
  function change(nextSurah: number, nextAyah: number | null) {
    audio.current?.pause()
    onChange(nextSurah, nextAyah)
  }

  function preview() {
    if (playing) return audio.current?.pause()
    const el = (audio.current ??= new Audio())
    el.src = alafasyUrl(s, ayah)
    el.onended = el.onpause = () => setPlaying(false)
    void el
      .play()
      .then(() => setPlaying(true))
      .catch(() => setPlaying(false))
  }

  return (
    <div className="ayah-picker">
      <div className="wheels">
        <Wheel
          label="Surah"
          options={surahOptions}
          value={s}
          onChange={(next) => change(next, allowWhole ? null : 1)} // a new surah starts at ayah 1 (or whole)
        />
        <Wheel
          label="Ayah"
          options={ayahOptions}
          value={ayah ?? WHOLE}
          onChange={(a) => change(s, a === WHOLE ? null : a)}
        />
      </div>
      <div className="row between">
        <strong>{refLabel(s, ayah)}</strong>
        <button type="button" className="secondary pill" onClick={preview}>
          {playing ? <Pause size={18} aria-hidden /> : <Play size={18} aria-hidden />} {playing ? 'Stop' : 'Listen'}
        </button>
      </div>
    </div>
  )
}
