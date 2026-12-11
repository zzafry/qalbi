import { Suspense } from 'react'
import { AyahArea } from '@/components/public/ayah-area'
import { ExampleSliders } from '@/components/public/example-slider'
import { ayahRefsIn, withAyahText, type AyahLine } from '@/lib/ayah-text'
import { withFigures } from '@/lib/figures'
import { cleanNotes } from '@/lib/notes'
import { parseRef } from '@/lib/quran'
import { getAyahLines } from '@/server/quran-text'

// Shows formatted topic notes with the Arabic text under every ▶ ayah button. The HTML is sanitised on the server,
// so only the editor's formatting survives. The notes show at once with a skeleton under each button, then the text
// streams in. A button whose text can't be fetched just plays.
// `sliderLabels` turns each list of examples into a one-at-a-time slider (components/public/example-slider.tsx).
type Labels = { previous: string; next: string }

export function Notes({ value, sliderLabels }: { value: string; sliderLabels?: Labels }) {
  const html = withFigures(cleanNotes(value))
  const refs = ayahRefsIn(html)
  if (refs.length === 0) return <RichHtml html={html} sliderLabels={sliderLabels} />
  return (
    <Suspense fallback={<RichHtml html={withAyahText(html, 'loading')} sliderLabels={sliderLabels} />}>
      <LoadedNotes html={html} refs={refs} sliderLabels={sliderLabels} />
    </Suspense>
  )
}

function RichHtml({ html, sliderLabels }: { html: string; sliderLabels?: Labels }) {
  const notes = <div className="rich" dangerouslySetInnerHTML={{ __html: html }} />
  return <AyahArea>{sliderLabels ? <ExampleSliders labels={sliderLabels}>{notes}</ExampleSliders> : notes}</AyahArea>
}

async function LoadedNotes({ html, refs, sliderLabels }: { html: string; refs: string[]; sliderLabels?: Labels }) {
  const texts = new Map<string, AyahLine>()
  await Promise.all(
    refs.map(async (ref) => {
      const parsed = parseRef(ref)
      const line = parsed && (await getAyahLines(parsed.surah, parsed.ayah))?.[0]
      if (line) texts.set(ref, line)
    }),
  )
  return <RichHtml html={withAyahText(html, texts)} sliderLabels={sliderLabels} />
}
