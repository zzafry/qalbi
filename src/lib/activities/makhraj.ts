// Touch: Mystery Makhraj (Advanced). "Activity 3 makhrajQALBI": 5 sets of 6 letters and where each comes from,
// exactly as in the file. These are single letters, not Qur'an text.

export const MAKHRAJ_PLACES = ['jauf', 'halq', 'lisan', 'syafatain', 'khaisyum'] as const
export type MakhrajPlace = (typeof MAKHRAJ_PLACES)[number]

export type MakhrajSet = { letters: string[]; answer: Record<MakhrajPlace, string[]> }

// TODO(content): some letters sit in two places (ن in Lisan and Khaisyum, و in Jauf and Syafatain, ي in Jauf and
// Lisan), as in the file. Ask the ustaz whether both count.
export const MAKHRAJ_SETS: MakhrajSet[] = [
  {
    letters: ['ف', 'ن', 'ع', 'ق', 'ا', 'م'],
    answer: { jauf: ['ا'], halq: ['ع'], lisan: ['ق', 'ن'], syafatain: ['ف', 'م'], khaisyum: ['ن', 'م'] },
  },
  {
    letters: ['ن', 'ك', 'ل', 'ح', 'و', 'ب'],
    answer: { jauf: ['و'], halq: ['ح'], lisan: ['ن', 'ك', 'ل'], syafatain: ['و', 'ب'], khaisyum: ['ن'] },
  },
  {
    letters: ['ف', 'ض', 'ر', 'خ', 'ي', 'م'],
    answer: { jauf: ['ي'], halq: ['خ'], lisan: ['ر', 'ض', 'ي'], syafatain: ['ف', 'م'], khaisyum: ['م'] },
  },
  {
    letters: ['ن', 'م', 'ج', 'غ', 'ا', 'ت'],
    answer: { jauf: ['ا'], halq: ['غ'], lisan: ['ج', 'ت', 'ن'], syafatain: ['م'], khaisyum: ['م', 'ن'] },
  },
  {
    letters: ['م', 'د', 'ص', 'ء', 'و', 'ف'],
    answer: { jauf: ['و'], halq: ['ء'], lisan: ['ص', 'د'], syafatain: ['ف', 'و', 'م'], khaisyum: ['م'] },
  },
]

export const PLACE_LABELS: Record<MakhrajPlace, { name: string; ms: string; en: string }> = {
  jauf: { name: 'Al-Jauf', ms: 'rongga mulut', en: 'mouth cavity' },
  halq: { name: 'Al-Halq', ms: 'kerongkong', en: 'throat' },
  lisan: { name: 'Al-Lisan', ms: 'lidah', en: 'tongue' },
  syafatain: { name: 'Asy-Syafatain', ms: 'bibir', en: 'lips' },
  khaisyum: { name: 'Al-Khaisyum', ms: 'rongga hidung', en: 'nasal cavity' },
}
