import { describe, expect, it, vi } from 'vitest'

vi.mock('server-only', () => ({}))
const { arabicHeading, cleanNotes, notesAreEmpty, withoutArabicHeading } = await import('@/lib/notes')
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

  it('keeps a known diagram marker and drops an unknown or tampered one', () => {
    expect(cleanNotes('<figure data-figure="jauf"></figure>')).toBe('<figure data-figure="jauf"></figure>')
    expect(cleanNotes('<figure data-figure="evil" onclick="x"><img src="https://evil"></figure>')).toBe('')
  })

  it('treats an editor with no text as empty', () => {
    expect(notesAreEmpty('<p></p>')).toBe(true)
    expect(notesAreEmpty('<p>ا</p>')).toBe(false)
  })

  it('finds the Arabic name heading for the topic list', () => {
    expect(arabicHeading('<h2>Mad Asli</h2><h3>إِظْهَارٌ</h3><h2>قَلْقَلَة</h2>')).toBe('إِظْهَارٌ')
    expect(arabicHeading('<h2>Intro</h2><p>نْ</p>')).toBeNull()
    expect(arabicHeading('<h3>Huruf alif (ا) sukun</h3>')).toBeNull()
  })

  it('drops only that Arabic name heading when the page shows it by the title', () => {
    expect(withoutArabicHeading('<h2>إِظْهَارٌ</h2><p>Maksud</p><h2>قَلْقَلَة</h2>')).toBe('<p>Maksud</p><h2>قَلْقَلَة</h2>')
    expect(withoutArabicHeading('<h2>Intro</h2><p>x</p>')).toBe('<h2>Intro</h2><p>x</p>')
  })
})
