'use client'

import { useState } from 'react'
import { addTopicAudio } from '@/app/teacher/actions'
import { AyahPicker } from '@/components/content/ayah-picker'
import { ActionForm } from '@/components/ui/action-form'
import { SubmitButton } from '@/components/ui/submit-button'
import type { Strings } from '@/lib/strings'

type Props = { topicId: number; startSurah: number; t: Pick<Strings, 'addAudio' | 'adding'> }

// Pick a surah (and optionally one ayah) on the wheels; the server builds the Alafasy link, so nobody pastes URLs.
export function AudioAdder({ topicId, startSurah, t }: Props) {
  const [ref, setRef] = useState<{ surah: number; ayah: number | null }>({ surah: startSurah, ayah: null })
  return (
    <ActionForm action={addTopicAudio} className="stack">
      <input type="hidden" name="topicId" value={topicId} />
      <input type="hidden" name="surah" value={ref.surah} />
      <input type="hidden" name="ayah" value={ref.ayah ?? ''} />
      <AyahPicker surah={ref.surah} ayah={ref.ayah} allowWhole onChange={(surah, ayah) => setRef({ surah, ayah })} />
      <SubmitButton className="secondary" pendingLabel={t.adding}>
        {t.addAudio}
      </SubmitButton>
    </ActionForm>
  )
}
