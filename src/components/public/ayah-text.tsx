import { arabicNumber, SURAH_PREVIEW, type AyahLine } from '@/lib/ayah-text'
import { getAyahLines } from '@/server/quran-text'

const Lines = ({ lines }: { lines: AyahLine[] }) =>
  lines.map((line) => (
    <p key={line.ayah} className="ayah-text" lang="ar" dir="rtl">
      {line.text}
      {' '}
      <span className="ayah-end">{arabicNumber(line.ayah)}</span>
    </p>
  ))

// The Arabic of a model recitation clip. A whole surah shows its first few ayahs and folds the rest away.
// Nothing shows if quran.com fails: the audio and its label still work.
export async function AyahText({ surah, ayah, showAll }: { surah: number; ayah: number | null; showAll: string }) {
  const lines = await getAyahLines(surah, ayah)
  if (!lines) return null
  const rest = lines.slice(SURAH_PREVIEW)
  return (
    <div className="ayah-block">
      <Lines lines={lines.slice(0, SURAH_PREVIEW)} />
      {rest.length > 0 && (
        <details className="ayah-more">
          <summary>
            {showAll} ({lines.length})
          </summary>
          <Lines lines={rest} />
        </details>
      )}
    </div>
  )
}

export function AyahTextSkeleton({ lines = 1 }: { lines?: number }) {
  return (
    <div className="ayah-block" aria-hidden="true">
      {Array.from({ length: lines }, (_, i) => (
        <span key={i} className="ayah-skeleton" />
      ))}
    </div>
  )
}
