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

/**
 * Puts each ▶ button's ayah text right after it in cleaned notes HTML. `'loading'` puts a skeleton there instead;
 * a reference missing from `texts` (quran.com failed) gets nothing, so the button still plays.
 */
export function withAyahText(html: string, texts: Map<string, AyahLine> | 'loading'): string {
  return html.replace(AYAH_BUTTON, (button: string, ref: string) => {
    if (texts === 'loading') return `${button}<span class="ayah-skeleton" aria-hidden="true"></span>`
    const line = texts.get(ref)
    return line ? `${button}<span class="ayah-text" lang="ar" dir="rtl">${ayahHtml(line)}</span>` : button
  })
}
