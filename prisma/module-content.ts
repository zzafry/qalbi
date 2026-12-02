// The topics from "Module Tajweed UIA Section 90" (3 phases), one topic per rule. Malay notes only; the English page
// falls back to them. Spelling was corrected, never meaning (listed in the PR that added this file).
// TODO(content): every "Contoh" in the module is blank. The ustaz adds real ayah examples (▶ buttons) in the editor,
// replacing the highlighted placeholder (SPEC Open Question 8). Nothing shows publicly until a teacher approves it.

type Level = 'basic' | 'intermediate' | 'advanced'
export type ModuleTopic = { level: Level; titleMs: string; titleEn: string; surahRange: string; notesMs: string }

const TANWIN = 'ـً ـٍ ـٌ'
const NUN = `nun sakinah/mati (نْ) atau tanwin (${TANWIN})`
const EXAMPLE = '<p><strong>Contoh:</strong> <mark>menunggu contoh ayat daripada ustaz</mark></p>'

const p = (label: string, text: string) => `<p><strong>${label}:</strong> ${text}</p>`

const PHASE_1 = 'Surah al-Nas – Surah al-Dhuha'
const PHASE_2 = 'Surah al-Infitar & Surah al-Mutaffifin'
const PHASE_3 = "Surah al-Naba'"

const QALQALAH_INTRO =
  p(
    'Maksud',
    'lantunan atau detakan bunyi yang dipantulkan apabila huruf qalqalah bertanda sukun atau berbaris ketika diwaqafkan bacaan padanya',
  ) + p('5 huruf qalqalah', 'ق، ط، ب، ج، د')

export const MODULE_TOPICS: ModuleTopic[] = [
  // Phase 1: Hukum Bacaan Nun Mati/Tanwin
  {
    level: 'basic',
    titleMs: 'Izhar Halqi',
    titleEn: 'Izhar Halqi (clear, from the throat)',
    surahRange: PHASE_1,
    notesMs:
      '<h2>إِظْهَارٌ حَلْقِيٌّ</h2>' +
      p('Maksud', 'Izhar: jelas atau nyata. Halqi: halkum atau kerongkong.') +
      p('Berlaku apabila', `${NUN} bertemu dengan salah satu daripada 6 huruf halqi: ء ه ع ح غ خ`) +
      p('Cara bacaan', `membaca ${NUN} dengan terang dan jelas tanpa dengung.`) +
      EXAMPLE,
  },
  {
    level: 'basic',
    titleMs: 'Idgham Bila Ghunnah',
    titleEn: 'Idgham Bila Ghunnah (merging without a nasal sound)',
    surahRange: PHASE_1,
    notesMs:
      '<h2>إِدْغَامٌ بِلَا غُنَّةٌ</h2>' +
      p('Maksud', 'memasukkan tanpa dengung.') +
      p('Berlaku apabila', `${NUN} bertemu dengan huruf lam (ل) atau ra’ (ر) dalam 2 perkataan.`) +
      p('Cara bacaan', `memasukkan sebutan ${NUN} ke dalam huruf ra’ (ر) atau lam (ل) tanpa dengung.`) +
      EXAMPLE,
  },
  {
    level: 'basic',
    titleMs: 'Idgham Bi Ghunnah (Ma’al Ghunnah)',
    titleEn: 'Idgham Bi Ghunnah (merging with a nasal sound)',
    surahRange: PHASE_1,
    notesMs:
      '<h2>إِدْغَامٌ مَعَ الْغُنَّةِ</h2>' +
      p('Maksud', 'memasukkan dengan dengung.') +
      p('Berlaku apabila', `${NUN} bertemu dengan salah satu huruf Idgham Bi Ghunnah: ي و م ن dalam dua perkataan.`) +
      p(
        'Cara bacaan',
        `memasukkan sebutan ${NUN} ke dalam huruf selepasnya dan dibaca secara idgham beserta dengung 2 harakat.`,
      ) +
      EXAMPLE,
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
      EXAMPLE,
  },
  {
    level: 'basic',
    titleMs: 'Iqlab',
    titleEn: 'Iqlab (changing to mim)',
    surahRange: PHASE_1,
    notesMs:
      '<h2>إِقْلَابٌ</h2>' +
      p('Maksud', 'membalikkan atau menggantikan.') +
      p('Berlaku apabila', `${NUN} bertemu dengan huruf ba (ب).`) +
      p(
        'Cara bacaan',
        'mengubah atau menukarkan bunyi nun mati/sakinah (نْ) menjadi bunyi huruf mim mati (مْ) serta didengungkan 2 harakat.',
      ) +
      EXAMPLE,
  },
  {
    level: 'basic',
    titleMs: 'Ikhfa’ Haqiqi',
    titleEn: 'Ikhfa’ Haqiqi (hidden)',
    surahRange: PHASE_1,
    notesMs:
      p('Maksud', 'sembunyi, samar atau tidak jelas.') +
      // The module says 15 letters but lists 13 (ط and ظ are missing). Left as written for the ustaz to confirm.
      p('Berlaku apabila', `${NUN} bertemu dengan salah satu daripada 15 huruf: ت ث ج د ذ ز س ش ص ض ف ق ك`) +
      p('Cara bacaan', `menyebut ${NUN} dengan cara bacaan antara izhar dengan idgham.`) +
      EXAMPLE,
  },

  // Phase 2: Hukum Mad
  {
    level: 'intermediate',
    titleMs: 'Pengenalan Mad dan Mad Asli',
    titleEn: 'Introduction to Mad, and Mad Asli',
    surahRange: PHASE_2,
    notesMs:
      p('Maksud mad', 'bacaan panjang atau memanjangkan suara pada sesuatu bacaan.') +
      p('3 huruf mad', 'ي و ا') +
      '<p>Mad terbahagi kepada 2: Mad Asli dan Mad Far’i.</p>' +
      '<h2>Mad Asli</h2>' +
      p('Maksud', 'asal.') +
      p('Cara bacaan', 'panjang tetap dengan kadar 2 harakat sahaja.') +
      '<p><strong>Berlaku apabila:</strong></p>' +
      '<ul>' +
      '<li>Huruf alif (ا) sukun didahului dengan huruf berbaris atas.</li>' +
      '<li>Huruf ya’ (ي) sukun didahului dengan huruf berbaris bawah.</li>' +
      '<li>Huruf wau (و) sukun didahului dengan huruf berbaris depan.</li>' +
      '</ul>' +
      EXAMPLE,
  },
  {
    level: 'intermediate',
    titleMs: 'Mad Wajib Muttasil',
    titleEn: 'Mad Wajib Muttasil (connected)',
    surahRange: PHASE_2,
    notesMs:
      p('Maksud', 'muttasil bermaksud bersambung atau berantai.') +
      p('Berlaku apabila', 'salah satu huruf mad bertemu dengan huruf hamzah (ء) dalam satu perkataan.') +
      p('Cara bacaan', 'dibaca panjang 4, 5 atau 6 harakat.') +
      EXAMPLE,
  },
  {
    level: 'intermediate',
    titleMs: 'Mad Jaiz Munfasil',
    titleEn: 'Mad Jaiz Munfasil (separated)',
    surahRange: PHASE_2,
    notesMs:
      p('Maksud', 'munfasil bermaksud berpisah.') +
      p('Berlaku apabila', 'salah satu huruf mad bertemu dengan huruf hamzah (ء) dalam 2 perkataan berlainan.') +
      p('Cara bacaan', 'dibaca panjang 4 atau 5 harakat.') +
      EXAMPLE,
  },
  {
    level: 'intermediate',
    titleMs: 'Mad ‘Aridh Lissukun',
    titleEn: 'Mad ‘Aridh Lissukun (stopping on a sukun)',
    surahRange: PHASE_2,
    notesMs:
      p('Maksud', 'mad yang mendatang kerana sukun.') +
      p(
        'Berlaku apabila',
        'selepas mad asli ada satu huruf berbaris, dan huruf tersebut disukunkan kerana waqaf (berhenti).',
      ) +
      p('Cara bacaan', 'dibaca panjang 2, 4 atau 6 harakat.') +
      EXAMPLE,
  },
  {
    level: 'intermediate',
    titleMs: 'Mad Lin',
    titleEn: 'Mad Lin (soft)',
    surahRange: PHASE_2,
    notesMs:
      p('Maksud', 'lembut.') +
      // The module doesn't name the huruf lin here. Left as written for the ustaz to complete.
      p('Berlaku apabila', 'huruf lin bertemu dengan sukun yang mendatang ketika waqaf sahaja.') +
      p('Cara bacaan', 'dibaca panjang 2, 4 atau 6 harakat ketika waqaf.') +
      EXAMPLE,
  },

  // Phase 3: Qalqalah
  {
    level: 'advanced',
    titleMs: 'Pengenalan Qalqalah',
    titleEn: 'Introduction to Qalqalah',
    surahRange: PHASE_3,
    notesMs: QALQALAH_INTRO,
  },
  {
    level: 'advanced',
    titleMs: 'Qalqalah Sughra',
    titleEn: 'Qalqalah Sughra (small bounce)',
    surahRange: PHASE_3,
    notesMs:
      p('Maksud', 'sughra bermaksud kecil, merujuk kepada lantunan yang paling rendah atau kecil.') +
      p('Berlaku apabila', 'huruf qalqalah bertanda sukun berada di pertengahan kalimah atau bacaan.') +
      EXAMPLE,
  },
  {
    level: 'advanced',
    titleMs: 'Qalqalah Kubra',
    titleEn: 'Qalqalah Kubra (medium bounce)',
    surahRange: PHASE_3,
    notesMs:
      p('Maksud', 'kubra bermaksud besar, merujuk kepada lantunan yang sederhana kuat.') +
      p(
        'Berlaku apabila',
        'mewaqafkan bacaan pada huruf qalqalah yang berada di hujung kalimah, dan huruf tersebut tidak bertanda syaddah.',
      ) +
      '<p>Sukun pada huruf qalqalah di sini merupakan sukun yang ‘aridh (mendatang) disebabkan waqaf padanya.</p>' +
      EXAMPLE,
  },
  {
    level: 'advanced',
    titleMs: 'Qalqalah Akbar',
    titleEn: 'Qalqalah Akbar (biggest bounce)',
    surahRange: PHASE_3,
    notesMs:
      p('Maksud', 'akbar bermaksud paling besar, merujuk kepada lantunan yang paling kuat.') +
      p(
        'Berlaku apabila',
        'mewaqafkan bacaan pada huruf qalqalah yang berada di hujung kalimah, dan huruf tersebut bertanda syaddah.',
      ) +
      '<p>Sukun pada huruf qalqalah di sini merupakan sukun yang ‘aridh (mendatang) disebabkan waqaf padanya.</p>' +
      EXAMPLE,
  },
]
