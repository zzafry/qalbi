'use client'

import { useState } from 'react'
import { AyahPicker } from '@/components/content/ayah-picker'
import { SubmitButton } from '@/components/ui/submit-button'

// Pick a surah (and optionally one ayah) on the wheels; the server builds the Alafasy link, so nobody pastes URLs.
type Props = { topicId: number; startSurah: number; addAudio: (form: FormData) => Promise<void> }

export function AudioAdder({ topicId, startSurah, addAudio }: Props) {
  const [ref, setRef] = useState<{ surah: number; ayah: number | null }>({ surah: startSurah, ayah: null })
  return (
    <div className="stack">
      <form action={addAudio} className="stack">
        <input type="hidden" name="topic_id" value={topicId} />
        <input type="hidden" name="surah_no" value={ref.surah} />
        <input type="hidden" name="ayah_no" value={ref.ayah ?? ''} />
        <AyahPicker surah={ref.surah} ayah={ref.ayah} allowWhole onChange={(surah, ayah) => setRef({ surah, ayah })} />
        <SubmitButton className="secondary" pendingLabel="Adding…">
          Add this audio
        </SubmitButton>
      </form>
      <details>
        <summary className="muted small">Paste a link instead</summary>
        <form action={addAudio} className="grid-2" style={{ marginTop: 'var(--space-3)' }}>
          <input type="hidden" name="topic_id" value={topicId} />
          <label>
            Title
            <input name="surah" placeholder="e.g. al-Nas" required />
          </label>
          <label>
            Audio link
            <input name="url" type="url" placeholder="https://…mp3" required />
          </label>
          <SubmitButton className="secondary" pendingLabel="Adding…">
            Add link
          </SubmitButton>
        </form>
      </details>
    </div>
  )
}
