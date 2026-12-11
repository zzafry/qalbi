import type { AyahCard, Text } from './types'

// Hearing: Listener and Reciter (Basic). "MODULE QALBI PHASE 1 Activity 1 (RECITER & LISTENER)": 10 ayat. The reciter
// reads the ayah from the laptop and taps the answer the listener (who can't see the screen) says.

const IZHAR_HALQI: Text = { ms: 'Izhar Halqi', en: 'Izhar Halqi' }
const IDGHAM_BILA: Text = { ms: 'Idgham Bila Ghunnah', en: 'Idgham Bila Ghunnah' }
const IDGHAM_BI: Text = { ms: 'Idgham Bi Ghunnah', en: 'Idgham Bi Ghunnah' }
const IKHFA: Text = { ms: 'Ikhfa’ Haqiqi', en: 'Ikhfa’ Haqiqi' }
const IQLAB: Text = { ms: 'Iqlab', en: 'Iqlab' }
const IZHAR_MUTLAQ: Text = { ms: 'Izhar Mutlaq', en: 'Izhar Mutlaq' }

/** The six rules of nun sakinah and tanween: the pool the three answer choices come from. */
export const RECITER_TYPES: Text[] = [IZHAR_HALQI, IDGHAM_BILA, IDGHAM_BI, IZHAR_MUTLAQ, IQLAB, IKHFA]

const how = (ms: string, en: string): Text => ({ ms: `Cara bacaan: ${ms}`, en: `How to read: ${en}` })
const why = (ms: string, en: string): Text => ({ ms: `Sebab: ${ms}`, en: `Why: ${en}` })

const NO_GHUNNAH_MERGE = how(
  'bunyi dimasukkan ke dalam lam tanpa dengung.',
  'merge the sound into the lam, no ghunnah.',
)
const HIDDEN = how('dibaca samar dengan dengung 2 harakat.', 'say it hidden, with ghunnah for 2 counts.')

export const RECITER_CARDS: AyahCard[] = [
  {
    ref: '114:4',
    focus: 'مِن شَرِّ',
    answer: IKHFA,
    details: [why('nun sakinah (نْ) bertemu huruf syin (ش).', 'noon sakinah (نْ) meets shin (ش).'), HIDDEN],
  },
  {
    ref: '113:5',
    focus: 'حَاسِدٍ إِذَا',
    answer: IZHAR_HALQI,
    details: [
      why('tanwin (ـٍ) bertemu huruf hamzah (ء).', 'tanween (ـٍ) meets hamzah (ء).'),
      how('tanwin dibaca jelas tanpa dengung.', 'say the tanween clearly, no ghunnah.'),
    ],
  },
  {
    ref: '112:4',
    focus: 'يَكُن لَّهُۥ',
    answer: IDGHAM_BILA,
    details: [
      why('nun sakinah (نْ) bertemu huruf lam (ل) dalam dua perkataan.', 'noon sakinah (نْ) meets lam (ل) in two words.'),
      NO_GHUNNAH_MERGE,
    ],
  },
  {
    ref: '111:1',
    focus: 'لَهَبٍ وَتَبَّ',
    answer: IDGHAM_BI,
    details: [
      why('tanwin (ـٍ) bertemu huruf wau (و) dalam dua perkataan.', 'tanween (ـٍ) meets wau (و) in two words.'),
      how(
        'bunyi tanwin dimasukkan ke dalam wau dengan dengung 2 harakat.',
        'merge into the wau with ghunnah, 2 counts.',
      ),
    ],
  },
  {
    ref: '107:4',
    focus: 'فَوَيْلٌ لِّلْمُصَلِّينَ',
    answer: IDGHAM_BILA,
    details: [why('tanwin (ـٌ) bertemu huruf lam (ل).', 'tanween (ـٌ) meets lam (ل).'), NO_GHUNNAH_MERGE],
  },
  {
    ref: '104:4',
    focus: 'لَيُنۢبَذَنَّ',
    answer: IQLAB,
    details: [
      why('nun sakinah (نْ) bertemu huruf ba (ب).', 'noon sakinah (نْ) meets ba (ب).'),
      how('bunyi nun ditukar kepada mim dengan dengung 2 harakat.', 'change the noon into a mim, ghunnah 2 counts.'),
    ],
  },
  {
    ref: '103:2',
    focus: 'ٱلْإِنسَـٰنَ',
    answer: IKHFA,
    details: [
      why(
        'nun sakinah (نْ) bertemu huruf sin (س) dalam satu perkataan.',
        'noon sakinah (نْ) meets seen (س) in one word.',
      ),
      HIDDEN,
    ],
  },
  {
    ref: '99:7',
    focus: 'فَمَن يَعْمَلْ',
    answer: IDGHAM_BI,
    details: [
      why('nun sakinah (نْ) bertemu huruf ya (ي) dalam dua perkataan.', 'noon sakinah (نْ) meets ya (ي) in two words.'),
      how('bunyi nun dimasukkan ke dalam ya dengan dengung 2 harakat.', 'merge into the ya with ghunnah, 2 counts.'),
    ],
  },
  {
    ref: '93:4',
    focus: 'خَيْرٌ لَّكَ',
    answer: IDGHAM_BILA,
    details: [
      why('tanwin (ـٌ) bertemu huruf lam (ل) dalam dua perkataan.', 'tanween (ـٌ) meets lam (ل) in two words.'),
      NO_GHUNNAH_MERGE,
    ],
  },
  {
    ref: '61:4',
    focus: 'بُنْيَـٰنٌ',
    answer: IZHAR_MUTLAQ,
    details: [
      why('nun sakinah (نْ) bertemu huruf ya (ي) dalam satu perkataan.', 'noon sakinah (نْ) meets ya (ي) in one word.'),
      how('nun dibaca jelas tanpa dengung.', 'say the noon clearly, no ghunnah.'),
    ],
  },
]
