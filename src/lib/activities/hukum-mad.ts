import type { AyahCard, Text } from './types'

// Sight: Tajweed GO – Blind Mouse (Intermediate). "Phase2 Activity 2_Hukum_Mad.pdf": 15 ayat with the part to look at
// underlined. The PDF's columns slip from row 10, so the references here are the checked ones (tasks/plan.md 6.4).

const ASLI: Text = { ms: 'Mad Asli', en: 'Mad Asli' }
const MUTTASIL: Text = { ms: 'Mad Wajib Muttasil', en: 'Mad Wajib Muttasil' }
const MUNFASIL: Text = { ms: 'Mad Jaiz Munfasil', en: 'Mad Jaiz Munfasil' }
const ARIDH: Text = { ms: 'Mad ‘Aridh Lissukun', en: 'Mad ‘Aridh Lissukun' }
const LIN: Text = { ms: 'Mad Lin', en: 'Mad Lin' }

const counts = (ms: string, en: string): Text => ({ ms: `Kadar: ${ms}`, en: `Length: ${en}` })
const why = (ms: string, en: string): Text => ({ ms: `Sebab: ${ms}`, en: `Why: ${en}` })

const TWO = counts('2 harakat', '2 counts')
const FOUR_FIVE = counts('4 atau 5 harakat', '4 or 5 counts')
const WAQAF = counts('2, 4 atau 6 harakat (ketika waqaf)', '2, 4 or 6 counts (when stopping)')

const muttasil = why(
  'huruf mad alif bertemu hamzah dalam satu perkataan.',
  'the madd letter alif meets a hamzah in the same word.',
)
const munfasil = (letter: Text): Text =>
  why(
    `huruf mad ${letter.ms} di akhir perkataan bertemu hamzah di awal perkataan seterusnya.`,
    `the madd letter ${letter.en} ends a word and a hamzah starts the next.`,
  )
const aridh = (letter: string): Text =>
  why(
    `selepas mad asli ada huruf berbaris (${letter}) yang dimatikan kerana waqaf di hujung ayat.`,
    `a voweled letter (${letter}) after a mad asli becomes sukun because we stop at the end of the ayah.`,
  )
const lin = (letter: string, before: string): Text =>
  why(
    `huruf lin (${letter} sukun selepas ${before} berbaris atas) bertemu sukun mendatang ketika waqaf.`,
    `a lin letter (${letter} with sukun after ${before} with fathah) meets a temporary sukun when stopping.`,
  )
const ALIF: Text = { ms: 'alif', en: 'alif' }
const WAU: Text = { ms: 'wau', en: 'wau' }

/** Every answer a card can have: the options the Blind Mouse choices are drawn from. */
export const HUKUM_MAD_TYPES: Text[] = [ASLI, MUTTASIL, MUNFASIL, ARIDH, LIN]

export const HUKUM_MAD_CARDS: AyahCard[] = [
  {
    ref: '82:3',
    focus: 'ٱلْبِحَارُ',
    answer: ASLI,
    details: [TWO, why('alif (ا) sukun selepas huruf ح berbaris atas.', 'alif (ا) with sukun after ح with fathah.')],
  },
  {
    ref: '83:11',
    focus: 'ٱلَّذِينَ',
    answer: ASLI,
    details: [TWO, why('ya (ي) sukun selepas huruf ذ berbaris bawah.', 'ya (ي) with sukun after ذ with kasrah.')],
  },
  {
    ref: '82:4',
    focus: 'ٱلْقُبُورُ',
    answer: ASLI,
    details: [TWO, why('wau (و) sukun selepas huruf ب berbaris depan.', 'wau (و) with sukun after ب with dammah.')],
  },
  {
    ref: '82:1',
    focus: 'ٱلسَّمَآءُ',
    answer: MUTTASIL,
    details: [counts('4 atau 5 harakat (6 jika waqaf)', '4 or 5 counts (6 when stopping)'), muttasil],
  },
  { ref: '82:16', focus: 'بِغَآئِبِينَ', answer: MUTTASIL, details: [FOUR_FIVE, muttasil] },
  { ref: '83:23', focus: 'ٱلْأَرَآئِكِ', answer: MUTTASIL, details: [FOUR_FIVE, muttasil] },
  { ref: '83:7', focus: 'كَلَّآ إِنَّ', answer: MUNFASIL, details: [FOUR_FIVE, munfasil(ALIF)] },
  { ref: '83:8', focus: 'وَمَآ أَدْرَىٰكَ', answer: MUNFASIL, details: [FOUR_FIVE, munfasil(ALIF)] },
  { ref: '83:32', focus: 'قَالُوٓا۟ إِنَّ', answer: MUNFASIL, details: [FOUR_FIVE, munfasil(WAU)] },
  { ref: '82:6', focus: 'ٱلْكَرِيمِ', answer: ARIDH, details: [WAQAF, aridh('م')] },
  { ref: '82:10', focus: 'لَحَـٰفِظِينَ', answer: ARIDH, details: [WAQAF, aridh('ن')] },
  { ref: '83:21', focus: 'ٱلْمُقَرَّبُونَ', answer: ARIDH, details: [WAQAF, aridh('ن')] },
  { ref: '106:1', focus: 'قُرَيْشٍ', answer: LIN, details: [WAQAF, lin('ي', 'ر')] },
  { ref: '106:3', focus: 'ٱلْبَيْتِ', answer: LIN, details: [WAQAF, lin('ي', 'ب')] },
  { ref: '106:4', focus: 'خَوْفٍۭ', answer: LIN, details: [WAQAF, lin('و', 'خ')] },
]
