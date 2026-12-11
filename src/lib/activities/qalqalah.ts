import type { AyahCard, Text } from './types'

// Smell: Scent to Sifat (Advanced). "Activity_4_Qalqalah": 15 words, listed in the file by answer; shown here mixed so
// the order doesn't give the answer away.

const SUGHRA: Text = { ms: 'Qalqalah Sughra', en: 'Qalqalah Sughra' }
const KUBRA: Text = { ms: 'Qalqalah Kubra', en: 'Qalqalah Kubra' }
const AKBAR: Text = { ms: 'Qalqalah Akbar', en: 'Qalqalah Akbar' }

const sughra = (letter: string): Text[] => [
  {
    ms: `Huruf qalqalah (${letter}) bersukun di tengah kalimah: lantunan paling kecil.`,
    en: `The qalqalah letter (${letter}) has a sukun inside the word: the smallest bounce.`,
  },
]
const kubra = (letter: string): Text[] => [
  {
    ms: `Berhenti (waqaf) pada huruf qalqalah (${letter}) di hujung kalimah, tanpa syaddah: lantunan sederhana kuat.`,
    en: `We stop (waqaf) on the qalqalah letter (${letter}) at the end of the word, no shaddah: a stronger bounce.`,
  },
]
const akbar = (letter: string): Text[] => [
  {
    ms: `Berhenti (waqaf) pada huruf qalqalah (${letter}) bersyaddah di hujung kalimah: lantunan paling kuat.`,
    en: `We stop (waqaf) on the qalqalah letter (${letter}) with a shaddah at the end of the word: the strongest bounce.`,
  },
]

/** The three answers, in the order shown (green, blue, red). */
export const QALQALAH_TYPES: Text[] = [SUGHRA, KUBRA, AKBAR]

export const QALQALAH_CARDS: AyahCard[] = [
  { ref: '78:6', focus: 'نَجْعَلِ', answer: SUGHRA, details: sughra('ج') },
  { ref: '84:16', focus: 'بِٱلشَّفَقِ', answer: KUBRA, details: kubra('ق') },
  { ref: '78:39', focus: 'ٱلْحَقُّ', answer: AKBAR, details: akbar('ق') },
  { ref: '78:8', focus: 'وَخَلَقْنَـٰكُمْ', answer: SUGHRA, details: sughra('ق') },
  { ref: '84:17', focus: 'وَسَقَ', answer: KUBRA, details: kubra('ق') },
  { ref: '78:12', focus: 'سَبْعًا', answer: SUGHRA, details: sughra('ب') },
  { ref: '111:1', focus: 'وَتَبَّ', answer: AKBAR, details: akbar('ب') },
  { ref: '84:18', focus: 'ٱتَّسَقَ', answer: KUBRA, details: kubra('ق') },
  // TODO(content): the file lists this as Sughra, but no qalqalah letter in it has a sukun. Ask the ustaz.
  { ref: '78:14', focus: 'ٱلْمُعْصِرَٰتِ', answer: SUGHRA, details: sughra('—') },
  { ref: '84:19', focus: 'طَبَقٍ', answer: KUBRA, details: kubra('ق') },
  { ref: '78:19', focus: 'أَبْوَٰبًا', answer: SUGHRA, details: sughra('ب') },
  { ref: '2:189', focus: 'وَٱلْحَجِّ', answer: AKBAR, details: akbar('ج') },
  { ref: '85:1', focus: 'ٱلْبُرُوجِ', answer: KUBRA, details: kubra('ج') },
  { ref: '79:9', focus: 'أَبْصَـٰرُهَا', answer: SUGHRA, details: sughra('ب') },
  // TODO(content): Kubra only when stopping on it; read on (79:17) it is Sughra. Ask the ustaz.
  { ref: '79:17', focus: 'ٱذْهَبْ', answer: KUBRA, details: kubra('ب') },
]
