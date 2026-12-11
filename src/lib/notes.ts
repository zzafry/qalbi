import 'server-only'
import sanitizeHtml from 'sanitize-html'
import { isFigureKey } from '@/lib/figures'
import { plainToHtml } from '@/lib/notes-format'
import { parseRef } from '@/lib/quran'

// Only what the editor toolbar can make. No links, images, scripts, styles or attributes.
// Two exceptions: the ▶ ayah play button, <button type="button" data-ayah="106:4">, with a checked reference, and a
// module diagram marker, <figure data-figure="jauf">, with a known key (lib/figures.ts turns it into the image).
const ALLOWED: sanitizeHtml.IOptions = {
  allowedTags: [
    'p',
    'br',
    'h2',
    'h3',
    'strong',
    'em',
    'u',
    's',
    'mark',
    'ul',
    'ol',
    'li',
    'blockquote',
    'hr',
    'button',
    'figure',
  ],
  allowedAttributes: { button: ['type', 'data-ayah'], figure: ['data-figure'] },
  transformTags: {
    button: (_tag, attribs): sanitizeHtml.Tag => {
      const ref = parseRef(attribs['data-ayah'] ?? '')
      return ref
        ? { tagName: 'button', attribs: { type: 'button', 'data-ayah': `${ref.surah}:${ref.ayah}` } }
        : { tagName: 'span', attribs: {} }
    },
    figure: (_tag, attribs): sanitizeHtml.Tag => {
      const key = attribs['data-figure'] ?? ''
      return isFigureKey(key)
        ? { tagName: 'figure', attribs: { 'data-figure': key } }
        : { tagName: 'span', attribs: {} }
    },
  },
}

// Clean notes before saving and again before showing them (defence in depth; old plain-text notes still work).
export function cleanNotes(value: string): string {
  return sanitizeHtml(plainToHtml(value), ALLOWED).trim()
}

export const notesAreEmpty = (html: string) => !html.replace(/<[^>]*>/g, '').trim()

/** The text of the first heading written in Arabic (a hukum's Arabic name), or null when there is none. */
export function arabicHeading(html: string): string | null {
  for (const [, inner] of html.matchAll(/<h[23][^>]*>(.*?)<\/h[23]>/g)) {
    const text = sanitizeHtml(inner, { allowedTags: [], allowedAttributes: {} }).trim()
    if (/[؀-ۿ]/.test(text) && !/[A-Za-z]/.test(text)) return text
  }
  return null
}

/** The notes without the heading that arabicHeading() found, for a page that shows that name next to its title. */
export function withoutArabicHeading(html: string): string {
  const name = arabicHeading(html)
  if (!name) return html
  for (const m of html.matchAll(/<h[23][^>]*>(.*?)<\/h[23]>/g)) {
    if (sanitizeHtml(m[1], { allowedTags: [], allowedAttributes: {} }).trim() === name) {
      return html.slice(0, m.index) + html.slice(m.index + m[0].length)
    }
  }
  return html
}
