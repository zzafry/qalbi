// Topic notes are stored as a small subset of HTML (written with the rich text editor).
// Older notes are plain text, so they are converted to paragraphs when shown or edited.

const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

export const looksLikeHtml = (s: string) =>
  /<\/?(p|h2|h3|strong|em|mark|ul|ol|li|blockquote|br|button|figure)\b/i.test(s)

export function plainToHtml(text: string): string {
  if (!text.trim()) return ''
  if (looksLikeHtml(text)) return text
  return text
    .trim()
    .split(/\n{2,}/)
    .map((block) => `<p>${escape(block).replace(/\n/g, '<br>')}</p>`)
    .join('')
}
