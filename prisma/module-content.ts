// The topics from "Module Tajweed UIA Section 90" (QALBI_DEV on Drive, 11 Dec): 3 phases plus Makhraj al-Huruf, one
// topic per rule, in Malay (MY module) and English (ENG module). Spelling was corrected, never meaning.
// Every example is the module's own word, with the letters of its hukum underlined, and a ▶ button on its real ayah. Each reference was checked against the
// quran.com Uthmani text (the word appears in that ayah); prisma/module-content.test.ts checks the references parse.
// Content changes from the module, for the ustaz to confirm:
// - Ikhfa' Haqiqi: the module says 15 letters but lists 13; ط and ظ are added.
// - Idgham Bi Ghunnah: the module writes "مَن مَّقَامِ"; the ayah (al-Baqarah 2:125) reads "مِن مَّقَامِ".
// - Mad Lin: the huruf lin wording comes from the ENG module.
import { figureMarker } from '../src/lib/figures'
import { refLabel } from '../src/lib/quran'

type Level = 'basic' | 'intermediate' | 'advanced'
export type ModuleTopic = {
  level: Level
  titleMs: string
  titleEn: string
  surahRange: string
  notesMs: string
  notesEn: string
}

const TANWIN = 'ـً ـٍ ـٌ'
const NUN_MS = `nun sakinah/mati (نْ) atau tanwin (${TANWIN})`
const NUN_EN = `noon sakinah (نْ) or tanween (${TANWIN})`

const p = (label: string, text: string) => `<p><strong>${label}:</strong> ${text}</p>`

/** The ▶ play button, in the exact form the notes editor writes (src/lib/tiptap-ayah.ts). */
export const ayahButton = (ref: string) => {
  const [s, a] = ref.split(':').map(Number)
  return `<button type="button" data-ayah="${ref}">▶ ${refLabel(s, a)}</button>`
}

/** One example: the ayah, the module's word, the letters of the hukum in it (underlined), and its reason (MS, EN). */
type Example = [ref: string, word: string, hukum: string, ms?: string, en?: string]

/** The word with only the letters of the hukum underlined. Throws if they aren't in the word exactly once. */
export function markHukum(word: string, hukum: string): string {
  const at = word.indexOf(hukum)
  if (at < 0 || word.indexOf(hukum, at + 1) >= 0) throw new Error(`Hukum "${hukum}" not found once in "${word}"`)
  return `${word.slice(0, at)}<u>${hukum}</u>${word.slice(at + hukum.length)}`
}

function examples(list: Example[]): { ms: string; en: string } {
  const item = (ref: string, word: string, hukum: string, why?: string) =>
    `<li><strong>${markHukum(word, hukum)}</strong>${why ? ` – ${why}` : ''} ${ayahButton(ref)}</li>`
  return {
    ms: `<p><strong>Contoh:</strong></p><ul>${list.map(([r, w, h, ms]) => item(r, w, h, ms)).join('')}</ul>`,
    en: `<p><strong>Examples:</strong></p><ul>${list.map(([r, w, h, , en]) => item(r, w, h, en)).join('')}</ul>`,
  }
}

/** Example reason "X meets the letter Y", both languages. */
const meets = (who: 'nun' | 'tanwin', letter: string, nameMs: string, nameEn: string): [string, string] =>
  who === 'nun'
    ? [`nun mati bertemu huruf ${nameMs} (${letter})`, `noon sakinah meets ${nameEn} (${letter})`]
    : [`tanwin bertemu huruf ${nameMs} (${letter})`, `tanween meets ${nameEn} (${letter})`]

const PHASE_1 = 'Surah al-Nas – Surah al-Dhuha'
const PHASE_2 = 'Surah al-Infitar & Surah al-Mutaffifin'
const PHASE_3 = "Surah al-Naba'"
const MAKHRAJ_RANGE = "Surah al-Takwir – Surah 'Abasa"

// ── Phase 1: Hukum Bacaan Nun Mati/Tanwin ──────────────────────────────────────────────────────────────────────────

const izharHalqi = examples([
  ['93:10', 'تَنْهَرْ', 'نْهَ', ...meets('nun', 'ه', 'ha’', 'Ha’')],
  ['95:6', 'أَجْرٌ غَيْرُ', 'رٌ غَ', ...meets('tanwin', 'غ', 'ghain', 'Ghain')],
  ['96:2', 'مِنْ عَلَقٍ', 'نْ عَ', ...meets('nun', 'ع', '‘ain', '‘Ain')],
  ['96:16', 'كَـٰذِبَةٍ خَاطِئَةٍ', 'ةٍ خَ', ...meets('tanwin', 'خ', 'kha’', 'Kha’')],
  ['101:11', 'نَارٌ حَامِيَةٌ', 'رٌ حَ', ...meets('tanwin', 'ح', 'ha', 'Ha')],
  ['113:5', 'حَاسِدٍ إِذَا', 'دٍ إِ', ...meets('tanwin', 'ء', 'hamzah', 'Hamzah')],
])

const idghamBila = examples([
  ['107:4', 'فَوَيْلٌ لِّلْمُصَلِّينَ', 'لٌ لِّ', ...meets('tanwin', 'ل', 'lam', 'Lam')],
  ['101:7', 'عِيشَةٍ رَّاضِيَةٍ', 'ةٍ رَّ', ...meets('tanwin', 'ر', 'ra’', 'Ra’')],
  ['96:15', 'لَئِن لَّمْ', 'ن لَّ', ...meets('nun', 'ل', 'lam', 'Lam')],
  ['112:4', 'يَكُن لَّهُۥ', 'ن لَّ', ...meets('nun', 'ل', 'lam', 'Lam')],
])

const idghamBi = examples([
  ['111:1', 'لَهَبٍ وَتَبَّ', 'بٍ وَ', ...meets('tanwin', 'و', 'wau', 'Wau')],
  ['99:7', 'فَمَن يَعْمَلْ', 'ن يَ', ...meets('nun', 'ي', 'ya’', 'Ya’')],
  ['13:34', 'مِن وَاقٍ', 'ن وَ', ...meets('nun', 'و', 'wau', 'Wau')],
  ['2:125', 'مِن مَّقَامِ', 'ن مَّ', ...meets('nun', 'م', 'mim', 'Mim')],
])

const izharMutlaq = examples([
  ['87:16', 'الدُّنْيَا', 'نْيَ'],
  ['61:4', 'بُنْيَانٌ', 'نْيَ'],
  ['13:4', 'صِنْوَانٌ', 'نْوَ'],
  ['6:99', 'قِنْوَانٌ', 'نْوَ'],
])

const iqlab = examples([
  ['104:4', 'لَيُنۢبَذَنَّ', 'نۢبَ', ...meets('nun', 'ب', 'ba', 'Ba’')],
  ['98:4', 'مِنْ بَعْدِ', 'نْ بَ', ...meets('nun', 'ب', 'ba', 'Ba’')],
  ['80:16', 'كِرَامٍ بَرَرَةٍ', 'مٍ بَ', ...meets('tanwin', 'ب', 'ba', 'Ba’')],
  ['92:8', 'مَنْ بَخِلَ', 'نْ بَ', ...meets('nun', 'ب', 'ba', 'Ba’')],
])

const ikhfa = examples([
  ['103:2', 'ٱلْإِنسَـٰنَ', 'نسَ', ...meets('nun', 'س', 'sin', 'Sin')],
  ['96:13', 'إِن كَذَّبَ', 'ن كَ', ...meets('nun', 'ك', 'kaf', 'Kaf')],
  ['98:1', 'مُنفَكِّينَ', 'نفَ', ...meets('nun', 'ف', 'fa', 'Fa’')],
  ['98:8', 'عَدْنٍ تَجْرِى', 'نٍ تَ', ...meets('tanwin', 'ت', 'ta', 'Ta’')],
])

const IKHFA_LETTERS = 'ت ث ج د ذ ز س ش ص ض ط ظ ف ق ك'

// ── Phase 2: Hukum Mad ─────────────────────────────────────────────────────────────────────────────────────────────

const madAsliAlif = examples([
  ['82:1', 'إِذَا', 'ذَا'],
  ['82:6', 'مَا', 'مَا'],
  ['98:7', 'ٱلصَّـٰلِحَـٰتِ', 'صَّـٰ'],
  ['98:8', 'تَحْتِهَا', 'هَا'],
])
const madAsliYa = examples([
  ['98:8', 'خَـٰلِدِينَ', 'دِي'],
  ['100:4', 'بِهِۦ', 'هِۦ'],
  ['101:7', 'عِيشَةٍ', 'عِي'],
  ['106:1', 'لِإِيلَـٰفِ', 'إِي'],
])
const madAsliWau = examples([
  ['106:4', 'جُوعٍ', 'جُو'],
  ['107:7', 'وَيَمْنَعُونَ', 'عُو'],
  ['109:3', 'عَـٰبِدُونَ', 'دُو'],
  ['111:2', 'مَالُهُۥ', 'هُۥ'],
])

const muttasil = examples([
  ['82:1', 'ٱلسَّمَآءُ', 'مَآءُ'],
  ['82:6', 'يَـٰٓأَيُّهَا', 'يَـٰٓأَ'],
  ['82:16', 'بِغَآئِبِينَ', 'غَآئِ'],
  ['83:4', 'أُو۟لَـٰٓئِكَ', 'لَـٰٓئِ'],
])

const munfasil = examples([
  ['83:7', 'كَلَّآ إِنَّ', 'لَّآ إِ'],
  ['83:8', 'وَمَآ أَدْرَىٰكَ', 'مَآ أَ'],
  ['83:31', 'إِلَىٰٓ أَهْلِهِمُ', 'لَىٰٓ أَ'],
  ['83:32', 'قَالُوٓا۟ إِنَّ', 'لُوٓا۟ إِ'],
])

const aridh = examples([
  ['82:6', 'ٱلْكَرِيمِ', 'رِيمِ'],
  ['82:10', 'لَحَـٰفِظِينَ', 'ظِينَ'],
  ['83:4', 'مَّبْعُوثُونَ', 'ثُونَ'],
  ['83:21', 'ٱلْمُقَرَّبُونَ', 'بُونَ'],
])

const madLin = examples([
  ['106:4', 'مِّنْ خَوْفٍۭ', 'وْفٍۭ'],
  ['106:3', 'ٱلْبَيْتِ', 'يْتِ'],
  ['106:2', 'وَٱلصَّيْفِ', 'يْفِ'],
  ['106:1', 'قُرَيْشٍ', 'يْشٍ'],
])

/** Mad Asli's three cases, each with its own examples. */
const madAsliCases = (lang: 'ms' | 'en') => {
  const cases: [string, string, { ms: string; en: string }][] = [
    [
      'Huruf alif (ا) sukun didahului dengan huruf berbaris atas.',
      'Alif (ا) with sukun, preceded by a letter with fathah.',
      madAsliAlif,
    ],
    [
      'Huruf ya’ (ي) sukun didahului dengan huruf berbaris bawah.',
      'Ya’ (ي) with sukun, preceded by a letter with kasrah.',
      madAsliYa,
    ],
    [
      'Huruf wau (و) sukun didahului dengan huruf berbaris depan.',
      'Wau (و) with sukun, preceded by a letter with dhammah.',
      madAsliWau,
    ],
  ]
  return cases.map(([ms, en, ex]) => `<h3>${lang === 'ms' ? ms : en}</h3>${ex[lang]}`).join('')
}

// ── Phase 3: Qalqalah ──────────────────────────────────────────────────────────────────────────────────────────────

const sughra = examples([
  ['78:6', 'نَجْعَلِ', 'جْ'],
  ['78:8', 'وَخَلَقْنَـٰكُمْ', 'قْ'],
  ['78:12', 'سَبْعًا', 'بْ'],
  ['78:22', 'لِّلطَّـٰغِينَ', 'طَّ'],
])

const kubra = examples([
  ['84:16', 'بِٱلشَّفَقِ', 'قِ'],
  ['85:1', 'ٱلْبُرُوجِ', 'جِ'],
  ['85:4', 'ٱلْأُخْدُودِ', 'دِ'],
  ['85:19', 'تَكْذِيبٍ', 'بٍ'],
])

const akbar = examples([['111:1', 'وَتَبَّ', 'بَّ']])

const ARIDH_SUKUN_MS =
  '<p>Sukun pada huruf qalqalah di sini merupakan sukun yang ‘aridh (mendatang) disebabkan waqaf padanya.</p>'
const ARIDH_SUKUN_EN = '<p>The sukun on the qalqalah letter here is temporary, because we stop (waqaf) on it.</p>'

export const MODULE_TOPICS: ModuleTopic[] = [
  // Phase 1: Hukum Bacaan Nun Mati/Tanwin
  {
    level: 'basic',
    titleMs: 'Izhar Halqi',
    titleEn: 'Izhar Halqi (clear, from the throat)',
    surahRange: PHASE_1,
    notesMs:
      '<h2>إِظْهَارٌ حَلْقِيٌّ</h2>' +
      p('Maksud', 'Izhar: jelas atau nyata. Halqi: halkum atau kerongkong.') +
      p('Berlaku apabila', `${NUN_MS} bertemu dengan salah satu daripada 6 huruf halqi: ء ه ع ح غ خ`) +
      p('Cara bacaan', `membaca ${NUN_MS} dengan terang dan jelas tanpa dengung.`) +
      izharHalqi.ms,
    notesEn:
      '<h2>إِظْهَارٌ حَلْقِيٌّ</h2>' +
      p('Meaning', 'Izhar: to make something clear. Halqi: the throat.') +
      p('When', `${NUN_EN} meets one of the six throat letters: ء ه ع ح غ خ`) +
      p('How to read', `pronounce the ${NUN_EN} clearly, without nasalisation (ghunnah).`) +
      izharHalqi.en,
  },
  {
    level: 'basic',
    titleMs: 'Idgham Bila Ghunnah',
    titleEn: 'Idgham Bila Ghunnah (merging without a nasal sound)',
    surahRange: PHASE_1,
    notesMs:
      '<h2>إِدْغَامٌ بِلَا غُنَّةٌ</h2>' +
      p('Maksud', 'memasukkan tanpa dengung.') +
      p('Berlaku apabila', `${NUN_MS} bertemu dengan huruf lam (ل) atau ra’ (ر) dalam 2 perkataan.`) +
      p('Cara bacaan', `memasukkan sebutan ${NUN_MS} ke dalam huruf ra’ (ر) atau lam (ل) tanpa dengung.`) +
      idghamBila.ms,
    notesEn:
      '<h2>إِدْغَامٌ بِلَا غُنَّةٌ</h2>' +
      p('Meaning', 'merging without nasalisation (ghunnah).') +
      p('When', `${NUN_EN} meets Lam (ل) or Ra’ (ر), in two separate words.`) +
      p('How to read', `merge the sound of the ${NUN_EN} into the Lam or Ra’ that follows, without nasalisation.`) +
      idghamBila.en,
  },
  {
    level: 'basic',
    titleMs: 'Idgham Bi Ghunnah (Ma’al Ghunnah)',
    titleEn: 'Idgham Bi Ghunnah (merging with a nasal sound)',
    surahRange: PHASE_1,
    notesMs:
      '<h2>إِدْغَامٌ مَعَ الْغُنَّةِ</h2>' +
      p('Maksud', 'memasukkan dengan dengung.') +
      p(
        'Berlaku apabila',
        `${NUN_MS} bertemu dengan salah satu huruf Idgham Bi Ghunnah: ي و م ن dalam dua perkataan.`,
      ) +
      p(
        'Cara bacaan',
        `memasukkan sebutan ${NUN_MS} ke dalam huruf selepasnya dan dibaca secara idgham beserta dengung 2 harakat.`,
      ) +
      idghamBi.ms,
    notesEn:
      '<h2>إِدْغَامٌ مَعَ الْغُنَّةِ</h2>' +
      p('Meaning', 'merging with nasalisation (ghunnah).') +
      p('When', `${NUN_EN} meets one of four letters: Ya’ (ي), Wau (و), Mim (م), Noon (ن), in two separate words.`) +
      p(
        'How to read',
        `merge the sound of the ${NUN_EN} into the letter that follows, with nasalisation for 2 counts (harakat).`,
      ) +
      idghamBi.en,
  },
  {
    level: 'basic',
    titleMs: 'Izhar Mutlaq',
    titleEn: 'Izhar Mutlaq (always clear)',
    surahRange: PHASE_1,
    notesMs:
      '<h2>إِظْهَارٌ مُطْلَقٌ</h2>' +
      p(
        'Berlaku apabila',
        'nun mati/sakinah (نْ) bertemu dengan huruf Idgham Bi Ghunnah: ي و م ن dalam satu perkataan.',
      ) +
      p('Cara bacaan', 'dibaca secara jelas tanpa didengungkan.') +
      '<p>Hanya ada 4 perkataan sahaja dalam al-Quran.</p>' +
      izharMutlaq.ms,
    notesEn:
      '<h2>إِظْهَارٌ مُطْلَقٌ</h2>' +
      p('When', 'noon sakinah (نْ) meets one of the Idgham Bi Ghunnah letters (ي و م ن) within a single word.') +
      p('How to read', 'pronounce the noon sakinah clearly, without merging it into the next letter.') +
      '<p>Only four words in the whole Qur’an have this rule.</p>' +
      izharMutlaq.en,
  },
  {
    level: 'basic',
    titleMs: 'Iqlab',
    titleEn: 'Iqlab (changing to mim)',
    surahRange: PHASE_1,
    notesMs:
      '<h2>إِقْلَابٌ</h2>' +
      p('Maksud', 'membalikkan atau menggantikan.') +
      p('Berlaku apabila', `${NUN_MS} bertemu dengan huruf ba (ب).`) +
      p(
        'Cara bacaan',
        'mengubah atau menukarkan bunyi nun mati/sakinah (نْ) menjadi bunyi huruf mim mati (مْ) serta didengungkan 2 harakat.',
      ) +
      iqlab.ms,
    notesEn:
      '<h2>إِقْلَابٌ</h2>' +
      p('Meaning', 'to change or convert.') +
      p('When', `${NUN_EN} meets Ba’ (ب).`) +
      p(
        'How to read',
        `change the sound of the ${NUN_EN} into a hidden Mim (مْ), with nasalisation for 2 counts (harakat).`,
      ) +
      iqlab.en,
  },
  {
    level: 'basic',
    titleMs: 'Ikhfa’ Haqiqi',
    titleEn: 'Ikhfa’ Haqiqi (hidden)',
    surahRange: PHASE_1,
    notesMs:
      '<h2>إِخْفَاءٌ حَقِيقِيٌّ</h2>' +
      p('Maksud', 'sembunyi, samar atau tidak jelas.') +
      p('Berlaku apabila', `${NUN_MS} bertemu dengan salah satu daripada 15 huruf: ${IKHFA_LETTERS}`) +
      p('Cara bacaan', `menyebut ${NUN_MS} dengan cara bacaan antara izhar dengan idgham, beserta dengung.`) +
      ikhfa.ms,
    notesEn:
      '<h2>إِخْفَاءٌ حَقِيقِيٌّ</h2>' +
      p('Meaning', 'to hide or conceal.') +
      p('When', `${NUN_EN} meets one of 15 letters: ${IKHFA_LETTERS}`) +
      p(
        'How to read',
        `pronounce the ${NUN_EN} between Izhar (clear) and Idgham (merged), with nasalisation (ghunnah).`,
      ) +
      ikhfa.en,
  },

  // Phase 2: Hukum Mad
  {
    level: 'intermediate',
    titleMs: 'Pengenalan Mad dan Mad Asli',
    titleEn: 'Introduction to Mad, and Mad Asli',
    surahRange: PHASE_2,
    notesMs:
      '<h2>مَدّ أَصْلِيّ</h2>' +
      p('Maksud mad', 'bacaan panjang atau memanjangkan suara pada sesuatu bacaan.') +
      p('3 huruf mad', 'ي و ا') +
      '<p>Mad terbahagi kepada 2: Mad Asli dan Mad Far’i.</p>' +
      '<h2>Mad Asli</h2>' +
      p('Maksud', 'asal.') +
      p('Cara bacaan', 'panjang tetap dengan kadar 2 harakat sahaja.') +
      '<p><strong>Berlaku apabila:</strong></p>' +
      madAsliCases('ms'),
    notesEn:
      '<h2>مَدّ أَصْلِيّ</h2>' +
      p('Meaning of mad', 'to lengthen or stretch the sound when reciting.') +
      p('The 3 mad letters', 'Alif (ا), Wau (و), Ya’ (ي)') +
      '<p>Mad has two main kinds: Mad Asli (natural) and Mad Far’i (secondary).</p>' +
      '<h2>Mad Asli</h2>' +
      p('Meaning', 'original or natural.') +
      p('How to read', 'stretch the sound for exactly 2 counts (harakat).') +
      '<p><strong>When:</strong></p>' +
      madAsliCases('en'),
  },
  {
    level: 'intermediate',
    titleMs: 'Mad Wajib Muttasil',
    titleEn: 'Mad Wajib Muttasil (connected)',
    surahRange: PHASE_2,
    notesMs:
      '<h2>مَدّ وَاجِب مُتَّصِل</h2>' +
      p('Maksud', 'muttasil bermaksud bersambung atau berantai.') +
      p('Berlaku apabila', 'salah satu huruf mad bertemu dengan huruf hamzah (ء) dalam satu perkataan.') +
      p('Cara bacaan', 'dibaca panjang 4, 5 atau 6 harakat.') +
      muttasil.ms,
    notesEn:
      '<h2>مَدّ وَاجِب مُتَّصِل</h2>' +
      p('Meaning', 'muttasil means connected or joined together.') +
      p('When', 'a mad letter is followed by a Hamzah (ء) within the same word.') +
      p('How to read', 'stretch the sound for 4, 5 or 6 counts (harakat).') +
      muttasil.en,
  },
  {
    level: 'intermediate',
    titleMs: 'Mad Jaiz Munfasil',
    titleEn: 'Mad Jaiz Munfasil (separated)',
    surahRange: PHASE_2,
    notesMs:
      '<h2>مَدّ جَائِز مُنْفَصِل</h2>' +
      p('Maksud', 'munfasil bermaksud berpisah.') +
      p('Berlaku apabila', 'salah satu huruf mad bertemu dengan huruf hamzah (ء) dalam 2 perkataan berlainan.') +
      p('Cara bacaan', 'dibaca panjang 4 atau 5 harakat.') +
      munfasil.ms,
    notesEn:
      '<h2>مَدّ جَائِز مُنْفَصِل</h2>' +
      p('Meaning', 'munfasil means separate or disconnected.') +
      p('When', 'a mad letter at the end of a word is followed by a Hamzah (ء) at the start of the next word.') +
      p('How to read', 'stretch the sound for 4 or 5 counts (harakat).') +
      munfasil.en,
  },
  {
    level: 'intermediate',
    titleMs: 'Mad ‘Aridh Lissukun',
    titleEn: 'Mad ‘Aridh Lissukun (stopping on a sukun)',
    surahRange: PHASE_2,
    notesMs:
      '<h2>مَدّ عَارِض لِلسُّكُون</h2>' +
      p('Maksud', 'mad yang mendatang kerana sukun.') +
      p(
        'Berlaku apabila',
        'selepas mad asli ada satu huruf berbaris, dan huruf tersebut disukunkan kerana waqaf (berhenti).',
      ) +
      p('Cara bacaan', 'dibaca panjang 2, 4 atau 6 harakat.') +
      aridh.ms,
    notesEn:
      '<h2>مَدّ عَارِض لِلسُّكُون</h2>' +
      p('Meaning', 'a temporary mad caused by a sukun.') +
      p(
        'When',
        'a Mad Asli is followed by a letter that normally has a vowel, but it becomes sukun because we stop (waqaf) there.',
      ) +
      p('How to read', 'stretch the sound for 2, 4 or 6 counts (harakat) when stopping.') +
      aridh.en,
  },
  {
    level: 'intermediate',
    titleMs: 'Mad Lin',
    titleEn: 'Mad Lin (soft)',
    surahRange: PHASE_2,
    notesMs:
      '<h2>مَدّ لِين</h2>' +
      p('Maksud', 'lembut.') +
      p(
        'Berlaku apabila',
        'huruf lin (وْ atau يْ yang didahului baris atas) bertemu dengan sukun yang mendatang ketika waqaf sahaja.',
      ) +
      p('Cara bacaan', 'dibaca panjang 2, 4 atau 6 harakat ketika waqaf.') +
      madLin.ms,
    notesEn:
      '<h2>مَدّ لِين</h2>' +
      p('Meaning', 'soft or gentle.') +
      p(
        'When',
        'a lin letter (وْ or يْ, preceded by a fathah) is followed by a temporary sukun because we stop (waqaf).',
      ) +
      p('How to read', 'stretch the sound for 2, 4 or 6 counts (harakat) when stopping.') +
      madLin.en,
  },

  // Phase 3: Qalqalah
  {
    level: 'advanced',
    titleMs: 'Pengenalan Qalqalah',
    titleEn: 'Introduction to Qalqalah',
    surahRange: PHASE_3,
    notesMs:
      '<h2>قَلْقَلَة</h2>' +
      p(
        'Maksud',
        'lantunan atau detakan bunyi yang dipantulkan apabila huruf qalqalah bertanda sukun atau berbaris ketika diwaqafkan bacaan padanya',
      ) +
      p('5 huruf qalqalah', 'ق، ط، ب، ج، د'),
    notesEn:
      '<h2>قَلْقَلَة</h2>' +
      p(
        'Meaning',
        'a bouncing or echoing sound, when a qalqalah letter has a sukun or becomes sukun because we stop (waqaf) on it.',
      ) +
      p('The 5 qalqalah letters', 'ق، ط، ب، ج، د'),
  },
  {
    level: 'advanced',
    titleMs: 'Qalqalah Sughra',
    titleEn: 'Qalqalah Sughra (small bounce)',
    surahRange: PHASE_3,
    notesMs:
      '<h2>قَلْقَلَة صُغْرَى</h2>' +
      p('Maksud', 'sughra bermaksud kecil, merujuk kepada lantunan yang paling rendah atau kecil.') +
      p('Berlaku apabila', 'huruf qalqalah bertanda sukun berada di pertengahan kalimah atau bacaan.') +
      sughra.ms,
    notesEn:
      '<h2>قَلْقَلَة صُغْرَى</h2>' +
      p('Meaning', 'sughra means small: the softest, lightest bounce.') +
      p('When', 'a qalqalah letter has a sukun in the middle of a word or during continuous recitation.') +
      sughra.en,
  },
  {
    level: 'advanced',
    titleMs: 'Qalqalah Kubra',
    titleEn: 'Qalqalah Kubra (medium bounce)',
    surahRange: PHASE_3,
    notesMs:
      '<h2>قَلْقَلَة كُبْرَى</h2>' +
      p('Maksud', 'kubra bermaksud besar, merujuk kepada lantunan yang sederhana kuat.') +
      p(
        'Berlaku apabila',
        'mewaqafkan bacaan pada huruf qalqalah yang berada di hujung kalimah, dan huruf tersebut tidak bertanda syaddah.',
      ) +
      ARIDH_SUKUN_MS +
      kubra.ms,
    notesEn:
      '<h2>قَلْقَلَة كُبْرَى</h2>' +
      p('Meaning', 'kubra means big: a stronger bounce.') +
      p('When', 'we stop (waqaf) on a qalqalah letter at the end of a word, and the letter has no shaddah (ّ).') +
      ARIDH_SUKUN_EN +
      kubra.en,
  },
  {
    level: 'advanced',
    titleMs: 'Qalqalah Akbar',
    titleEn: 'Qalqalah Akbar (biggest bounce)',
    surahRange: PHASE_3,
    notesMs:
      '<h2>قَلْقَلَة أَكْبَر</h2>' +
      p('Maksud', 'akbar bermaksud paling besar, merujuk kepada lantunan yang paling kuat.') +
      p(
        'Berlaku apabila',
        'mewaqafkan bacaan pada huruf qalqalah yang berada di hujung kalimah, dan huruf tersebut bertanda syaddah.',
      ) +
      ARIDH_SUKUN_MS +
      akbar.ms,
    notesEn:
      '<h2>قَلْقَلَة أَكْبَر</h2>' +
      p('Meaning', 'akbar means greatest: the strongest bounce.') +
      p('When', 'we stop (waqaf) on a qalqalah letter at the end of a word, and the letter has a shaddah (ّ).') +
      ARIDH_SUKUN_EN +
      akbar.en,
  },

  // Makhraj al-Huruf (the advanced level's last session, flow §5.1)
  {
    level: 'advanced',
    titleMs: 'Makhraj al-Huruf',
    titleEn: 'Makhraj al-Huruf (where letters come from)',
    surahRange: MAKHRAJ_RANGE,
    notesMs:
      '<h2>مَخَارِجُ الْحُرُوفِ</h2>' +
      p('Maksud', 'tempat keluar huruf.') +
      '<h3>1. Al-Jauf (الْجَوْف)</h3>' +
      p('Maksud', 'rongga mulut.') +
      '<p>Dari rongga kerongkong hingga rongga mulut, keluar daripadanya huruf mad: alif (ا), wau (و), ya (ي).</p>' +
      figureMarker('jauf') +
      '<h3>2. Al-Halq (الْحَلْق)</h3>' +
      p('Maksud', 'kerongkong.') +
      '<ul>' +
      '<li><strong>Pangkal kerongkong:</strong> hamzah (ء) dan ha’ (ه)</li>' +
      '<li><strong>Tengah kerongkong:</strong> ‘ain (ع) dan ha (ح)</li>' +
      '<li><strong>Hujung kerongkong</strong> (sebelah atas, dekat anak lidah): ghain (غ) dan kha’ (خ)</li>' +
      '</ul>' +
      figureMarker('halq') +
      '<h3>3. Al-Lisan (اللِّسَان)</h3>' +
      p('Maksud', 'lidah.') +
      p('18 huruf', 'ق ك ج ش ي ض ل ن ر ط د ت ص ز س ظ ذ ث') +
      figureMarker('lisan') +
      '<h3>4. Asy-Syafatain (الشَّفَتَان)</h3>' +
      p('Maksud', 'bibir.') +
      p('4 huruf', 'ف و م ب') +
      '<ul>' +
      '<li>Bibir bawah ditekan ke gigi kapak atas: ف</li>' +
      '<li>Bibir bawah dan atas rapat: ب م و</li>' +
      '</ul>' +
      figureMarker('syafatain') +
      '<h3>5. Al-Khaisyum (الْخَيْشُوم)</h3>' +
      p('Maksud', 'rongga hidung.') +
      '<p>Hanya huruf mim (م) dan nun (ن) yang bersifat dengung.</p>' +
      figureMarker('khaisyum'),
    notesEn:
      '<h2>مَخَارِجُ الْحُرُوفِ</h2>' +
      p('Meaning', 'the articulation points of the Arabic letters.') +
      '<h3>1. Al-Jawf (الْجَوْف)</h3>' +
      p('Meaning', 'the empty space of the mouth and throat.') +
      '<p>The three mad letters come from here: Alif (ا), Wau (و), Ya’ (ي).</p>' +
      figureMarker('jauf') +
      '<h3>2. Al-Halq (الْحَلْق)</h3>' +
      p('Meaning', 'the throat.') +
      '<ul>' +
      '<li><strong>Deepest part of the throat:</strong> Hamzah (ء) and Ha’ (ه)</li>' +
      '<li><strong>Middle of the throat:</strong> ‘Ain (ع) and Ha (ح)</li>' +
      '<li><strong>Upper part of the throat</strong>, near the tongue: Ghain (غ) and Kha’ (خ)</li>' +
      '</ul>' +
      figureMarker('halq') +
      '<h3>3. Al-Lisan (اللِّسَان)</h3>' +
      p('Meaning', 'the tongue.') +
      p('18 letters', 'ق ك ج ش ي ض ل ن ر ط د ت ص ز س ظ ذ ث') +
      figureMarker('lisan') +
      '<h3>4. Ash-Shafatain (الشَّفَتَان)</h3>' +
      p('Meaning', 'the two lips.') +
      p('4 letters', 'ف و م ب') +
      '<ul>' +
      '<li>Lower lip touches the upper front teeth: ف</li>' +
      '<li>Both lips come together or close: ب م و</li>' +
      '</ul>' +
      figureMarker('syafatain') +
      '<h3>5. Al-Khaishum (الْخَيْشُوم)</h3>' +
      p('Meaning', 'the nasal cavity.') +
      '<p>Only Noon (ن) and Mim (م) carry nasalisation (ghunnah).</p>' +
      figureMarker('khaisyum'),
  },
]
