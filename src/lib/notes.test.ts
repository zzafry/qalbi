import { describe, expect, it, vi } from 'vitest'

vi.mock('server-only', () => ({}))
const { cleanNotes, notesAreEmpty } = await import('@/lib/notes')
const { plainToHtml } = await import('@/lib/notes-format')

describe('topic notes', () => {
  it('turns old plain-text notes into paragraphs', () => {
    expect(plainToHtml('Baris satu\nBaris dua\n\nPerenggan baharu')).toBe(
      '<p>Baris satu<br>Baris dua</p><p>Perenggan baharu</p>',
    )
    expect(plainToHtml('   ')).toBe('')
  })

  it('escapes plain text that contains < or &', () => {
    expect(cleanNotes('a < b & c')).toBe('<p>a &lt; b &amp; c</p>')
  })

  it('keeps editor formatting', () => {
    const html =
      '<h2>Izhar</h2><h3>Maksud</h3><p><strong>Jelas</strong> <em>nyata</em> <mark>penting</mark></p><ul><li>ء</li></ul><blockquote><p>مَنْ ءَامَنَ</p></blockquote>'
    expect(cleanNotes(html)).toBe(html)
  })

  it('strips scripts, event handlers, links, images and styles from pasted content', () => {
    const dirty =
      '<p onclick="alert(1)" style="color:red">Hi<script>alert(1)</script><img src=x onerror=alert(1)><a href="javascript:alert(1)">link</a></p><iframe src="https://evil"></iframe>'
    expect(cleanNotes(dirty)).toBe('<p>Hilink</p>')
  })

  it('treats an editor with no text as empty', () => {
    expect(notesAreEmpty('<p></p>')).toBe(true)
    expect(notesAreEmpty('<p>ا</p>')).toBe(false)
  })
})
