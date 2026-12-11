// Teaching diagrams from the module (QALBI_DEV on Drive), served from public/images. Topic notes store only a marker,
// <figure data-figure="jauf"></figure>, so a pasted or edited note can never point an image anywhere else.
export const FIGURES = {
  jauf: { src: '/images/makhraj/jauf.png', alt: 'Makhraj Al-Jauf: rongga mulut', width: 354, height: 227 },
  halq: { src: '/images/makhraj/halq.png', alt: 'Makhraj Al-Halq: kerongkong', width: 354, height: 228 },
  lisan: { src: '/images/makhraj/lisan.jpg', alt: 'Makhraj Al-Lisan: lidah', width: 720, height: 467 },
  syafatain: { src: '/images/makhraj/syafatain.png', alt: 'Makhraj Asy-Syafatain: bibir', width: 329, height: 241 },
  khaisyum: { src: '/images/makhraj/khaisyum.jpg', alt: 'Makhraj Al-Khaisyum: rongga hidung', width: 774, height: 486 },
} as const

export type FigureKey = keyof typeof FIGURES

export const isFigureKey = (key: string): key is FigureKey => Object.hasOwn(FIGURES, key)

/** The marker the notes store for one diagram. */
export const figureMarker = (key: FigureKey) => `<figure data-figure="${key}"></figure>`

/** Swaps each (already sanitised) marker for its image. Unknown keys are dropped. */
export function withFigures(html: string): string {
  return html.replace(/<figure data-figure="([a-z]+)">.*?<\/figure>/g, (_, key: string) => {
    if (!isFigureKey(key)) return ''
    const f = FIGURES[key]
    return `<figure class="diagram"><img src="${f.src}" alt="${f.alt}" width="${f.width}" height="${f.height}" loading="lazy"></figure>`
  })
}
