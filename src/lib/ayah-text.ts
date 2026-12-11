// Shows the Arabic text of an ayah next to its recitation. The text itself comes from quran.com by reference
// (src/server/quran-text.ts); these helpers only place it.

export type AyahLine = { ayah: number; text: string }

/** A whole-surah clip shows this many ayahs, then a "show all" toggle. */
export const SURAH_PREVIEW = 3

// cleanNotes() always writes the ▶ button in exactly this form, with a checked reference.
const AYAH_BUTTON = /<button type="button" data-ayah="(\d{1,3}:\d{1,3})">[\s\S]*?<\/button>/g

const ESCAPES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
const escapeHtml = (s: string) => s.replace(/[&<>"']/g, (c) => ESCAPES[c])

/** Arabic-Indic digits, e.g. 12 → "١٢". */
export const arabicNumber = (n: number) => String(n).replace(/\d/g, (d) => String.fromCharCode(0x0660 + Number(d)))

/**
 * The ayah as HTML, ending in its number inside a drawn circle (class "ayah-end"), as printed in a mushaf. Drawn with
 * CSS instead of the U+06DD mark, which only wraps the number when the font composes them. A no-break space keeps the
 * number on the line of the last word.
 */
export const ayahHtml = ({ ayah, text }: AyahLine) =>
  `${escapeHtml(text)} <span class="ayah-end">${arabicNumber(ayah)}</span>`

/** The distinct "surah:ayah" references of the ▶ buttons in cleaned notes HTML, in order. */
export function ayahRefsIn(html: string): string[] {
  return [...new Set([...html.matchAll(AYAH_BUTTON)].map((m) => m[1]))]
}

// An example line as the module content writes it: the word (hukum letters in <u>), its reason, then the ▶ button.
const EXAMPLE =
  /<li><strong>([\s\S]*?)<\/strong>([^<]*)(<button type="button" data-ayah="(\d{1,3}:\d{1,3})">[\s\S]*?<\/button>)<\/li>/g

/**
 * The ayah as a list of letters, each with the span of text it covers (its marks included). Only the letters are
 * compared, so a word typed with other marks (ا for ٱ or a dagger alif, no small mim ۢ, marks in another order)
 * still matches the Uthmani text.
 */
function letters(s: string) {
  const out: { key: string; start: number; end: number }[] = []
  let i = 0
  for (const ch of s) {
    const base = [...ch.normalize('NFD')][0]
    const last = out.at(-1)
    if (ch === '\u0670')
      out.push({ key: 'ا', start: i, end: i + ch.length }) // dagger alif reads as alif
    else if (last && (ch === 'ـ' || /\p{M}/u.test(base)))
      last.end = i + ch.length // tatweel or a mark
    else out.push({ key: base === 'ٱ' ? 'ا' : base, start: i, end: i + ch.length })
    i += ch.length
  }
  return out
}

/** Where `word` sits in `ayah` (first match), comparing letters only. Null when it isn't there. */
export function findInAyah(ayah: string, word: string): [number, number] | null {
  const a = letters(ayah)
  const w = letters(word.trim()).map((c) => c.key)
  if (w.length === 0) return null
  for (let i = 0; i + w.length <= a.length; i++) {
    if (w.every((key, j) => a[i + j].key === key)) return [a[i].start, a[i + w.length - 1].end]
  }
  return null
}

/** The ayah with the example word underlined (class "ayah-hukum"), ending in its number like ayahHtml. */
function ayahWithWord(line: AyahLine, word: string): string {
  const at = findInAyah(line.text, word)
  if (!at) return ayahHtml(line)
  const [from, to] = at
  const text = line.text
  return `${escapeHtml(text.slice(0, from))}<span class="ayah-hukum">${escapeHtml(text.slice(from, to))}</span>${escapeHtml(text.slice(to))} <span class="ayah-end">${arabicNumber(line.ayah)}</span>`
}

/**
 * Puts each ▶ button's ayah text next to it in cleaned notes HTML. An example line is laid out ayah first: the full
 * ayah with the example word underlined and ▶ beside it, then the word and its reason. `'loading'` puts a skeleton
 * where the ayah goes; a reference missing from `texts` (quran.com failed) gets nothing, so the button still plays.
 */
export function withAyahText(html: string, texts: Map<string, AyahLine> | 'loading'): string {
  const ayahFor = (ref: string, word?: string) => {
    if (texts === 'loading') return '<span class="ayah-skeleton" aria-hidden="true"></span>'
    const line = texts.get(ref)
    if (!line) return ''
    const plain = word?.replace(/<[^>]*>/g, '')
    return `<span class="ayah-text" lang="ar" dir="rtl">${plain ? ayahWithWord(line, plain) : ayahHtml(line)}</span>`
  }
  // One pass, so a button already placed inside an example row isn't given a second ayah.
  return html.replace(
    new RegExp(`${EXAMPLE.source}|${AYAH_BUTTON.source}`, 'g'),
    (match: string, word?: string, reason?: string, button?: string, ref?: string, loneRef?: string) =>
      button && ref
        ? `<li class="example"><span class="ayah-row">${button}${ayahFor(ref, word)}</span><strong>${word}</strong>${reason?.trim() ? `<span class="example-why">${reason.trim()}</span>` : ''}</li>`
        : `${match}${ayahFor(loneRef!)}`,
  )
}
