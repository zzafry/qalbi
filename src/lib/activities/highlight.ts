const ESCAPES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
const escapeHtml = (s: string) => s.replace(/[&<>"']/g, (c) => ESCAPES[c])

/** The ayah as HTML with the card's focus in <mark>. The last match wins; no match leaves the ayah plain. */
export function highlightFocus(ayah: string, focus: string): string {
  const at = ayah.lastIndexOf(focus)
  if (at < 0) return escapeHtml(ayah)
  return `${escapeHtml(ayah.slice(0, at))}<mark>${escapeHtml(focus)}</mark>${escapeHtml(ayah.slice(at + focus.length))}`
}
