import { describe, expect, it } from 'vitest'
import { existsSync } from 'node:fs'
import { FIGURES, figureMarker, withFigures } from '@/lib/figures'

describe('module diagrams', () => {
  it('has a file in public/ for every diagram', () => {
    for (const f of Object.values(FIGURES)) expect(existsSync(`public${f.src}`), f.src).toBe(true)
  })

  it('swaps a marker for its image and drops an unknown one', () => {
    const html = withFigures(`<p>a</p>${figureMarker('lisan')}<figure data-figure="nope"></figure>`)
    expect(html).toBe(
      '<p>a</p><figure class="diagram"><img src="/images/makhraj/lisan.jpg" alt="Makhraj Al-Lisan: lidah" width="720" height="467" loading="lazy"></figure>',
    )
  })
})
