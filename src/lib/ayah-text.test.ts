import { describe, expect, it } from 'vitest'
import { arabicNumber, ayahHtml, ayahRefsIn, findInAyah, withAyahText } from '@/lib/ayah-text'

const button = (ref: string) => `<button type="button" data-ayah="${ref}">▶ ${ref}</button>`
const html = `<p>Contoh ${button('106:4')} dan ${button('112:1')}</p><p>${button('106:4')}</p>`

describe('ayah text', () => {
  it('writes ayah numbers in Arabic-Indic digits with the end-of-ayah mark', () => {
    expect(arabicNumber(4)).toBe('٤')
    expect(arabicNumber(286)).toBe('٢٨٦')
    expect(ayahHtml({ ayah: 12, text: 'نص' })).toBe('نص <span class="ayah-end">١٢</span>')
  })

  it('finds each distinct ▶ reference in notes, in order', () => {
    expect(ayahRefsIn(html)).toEqual(['106:4', '112:1'])
    expect(ayahRefsIn('<p>no buttons</p>')).toEqual([])
  })

  it('puts a skeleton after every button while loading', () => {
    expect(withAyahText(html, 'loading').match(/ayah-skeleton/g)).toHaveLength(3)
  })

  it('puts the escaped text after each button and skips references it has no text for', () => {
    const out = withAyahText(html, new Map([['106:4', { ayah: 4, text: 'نص <b>&' }]]))
    expect(out).toContain(
      `${button('106:4')}<span class="ayah-text" lang="ar" dir="rtl">نص &lt;b&gt;&amp; <span class="ayah-end">٤</span></span>`,
    )
    expect(out.match(/ayah-text/g)).toHaveLength(2)
    expect(out).toContain(`${button('112:1')}</p>`)
  })

  it('lays an example out ayah first, with ▶ beside it and the example word underlined', () => {
    const example = `<ul><li><strong>تَ<u>نْهَ</u>رْ</strong> – nun mati bertemu ha ${button('93:10')}</li></ul>`
    const out = withAyahText(example, new Map([['93:10', { ayah: 10, text: 'وَأَمَّا ٱلسَّآئِلَ فَلَا تَنْهَرْ' }]]))
    expect(out).toBe(
      `<ul><li class="example"><span class="ayah-row">${button('93:10')}<span class="ayah-text" lang="ar" dir="rtl">وَأَمَّا ٱلسَّآئِلَ فَلَا <span class="ayah-hukum">تَنْهَرْ</span> <span class="ayah-end">١٠</span></span></span><strong>تَ<u>نْهَ</u>رْ</strong><span class="example-why">– nun mati bertemu ha</span></li></ul>`,
    )
  })

  it('finds a word in the ayah even when its marks differ', () => {
    // shaddah + fathah vs fathah + shaddah, and آ vs ا + madd
    expect(findInAyah('فَوَيْلٌ لِّلْمُصَلِّينَ', 'لِّلْمُصَلِّينَ')).toEqual([9, 24])
    expect(findInAyah('رَبَّ', 'رَبَّ'.replace('َّ', 'َّ'))).not.toBeNull()
    expect(findInAyah('ٱلسَّمَآءُ', 'ٱلسَّمَآءُ'.normalize('NFD'))).not.toBeNull()
    expect(findInAyah('مِنْ عَلَقٍ', 'كَلَّا')).toBeNull()
    // ٱ / dagger alif / small mim in the Uthmani text, plain letters in the example
    expect(findInAyah('كَأَنَّهُم بُنْيَـٰنٌ مَّرْصُوصٌ', 'بُنْيَانٌ')).not.toBeNull()
    expect(findInAyah('وَأَمَّا مَنۢ بَخِلَ', 'مَنْ بَخِلَ')).not.toBeNull()
    expect(findInAyah('ٱلْحَيَوٰةَ ٱلدُّنْيَا', 'الدُّنْيَا')).not.toBeNull()
  })
})
