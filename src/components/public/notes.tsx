import { Suspense } from 'react'
import { AyahArea } from '@/components/public/ayah-area'
import { ayahRefsIn, withAyahText, type AyahLine } from '@/lib/ayah-text'
import { withFigures } from '@/lib/figures'
import { cleanNotes } from '@/lib/notes'
import { parseRef } from '@/lib/quran'
import { getAyahLines } from '@/server/quran-text'

// Shows formatted topic notes with the Arabic text under every ▶ ayah button. The HTML is sanitised on the server,
// so only the editor's formatting survives. The notes show at once with a skeleton under each button, then the text
// streams in. A button whose text can't be fetched just plays.
export function Notes({ value }: { value: string }) {
  const html = withFigures(cleanNotes(value))
  const refs = ayahRefsIn(html)
  if (refs.length === 0) return <RichHtml html={html} />
  return (
    <Suspense fallback={<RichHtml html={withAyahText(html, 'loading')} />}>
      <LoadedNotes html={html} refs={refs} />
    </Suspense>
  )
}

function RichHtml({ html }: { html: string }) {
  return (
    <AyahArea>
      <div className="rich" dangerouslySetInnerHTML={{ __html: html }} />
    </AyahArea>
  )
}

async function LoadedNotes({ html, refs }: { html: string; refs: string[] }) {
  const texts = new Map<string, AyahLine>()
  await Promise.all(
    refs.map(async (ref) => {
      const parsed = parseRef(ref)
      const line = parsed && (await getAyahLines(parsed.surah, parsed.ayah))?.[0]
      if (line) texts.set(ref, line)
    }),
  )
  return <RichHtml html={withAyahText(html, texts)} />
}
