// The 114 surahs (Malay transliteration) with their ayah counts, and Mishary Alafasy audio links (SPEC Decision 5:
// linked, never copied). Per-ayah audio: EveryAyah 64 kbps (~100 KB per ayah). Whole surah: mp3quran.net.

export type Surah = { number: number; name: string; ayahs: number }

const LIST: [string, number][] = [
  ['Al-Fatihah', 7],
  ['Al-Baqarah', 286],
  ["Ali 'Imran", 200],
  ["An-Nisa'", 176],
  ["Al-Ma'idah", 120],
  ["Al-An'am", 165],
  ["Al-A'raf", 206],
  ['Al-Anfal', 75],
  ['At-Taubah', 129],
  ['Yunus', 109],
  ['Hud', 123],
  ['Yusuf', 111],
  ["Ar-Ra'd", 43],
  ['Ibrahim', 52],
  ['Al-Hijr', 99],
  ['An-Nahl', 128],
  ["Al-Isra'", 111],
  ['Al-Kahf', 110],
  ['Maryam', 98],
  ['Taha', 135],
  ["Al-Anbiya'", 112],
  ['Al-Hajj', 78],
  ["Al-Mu'minun", 118],
  ['An-Nur', 64],
  ['Al-Furqan', 77],
  ["Asy-Syu'ara'", 227],
  ['An-Naml', 93],
  ['Al-Qasas', 88],
  ["Al-'Ankabut", 69],
  ['Ar-Rum', 60],
  ['Luqman', 34],
  ['As-Sajdah', 30],
  ['Al-Ahzab', 73],
  ["Saba'", 54],
  ['Fatir', 45],
  ['Yasin', 83],
  ['As-Saffat', 182],
  ['Sad', 88],
  ['Az-Zumar', 75],
  ['Ghafir', 85],
  ['Fussilat', 54],
  ['Asy-Syura', 53],
  ['Az-Zukhruf', 89],
  ['Ad-Dukhan', 59],
  ['Al-Jathiyah', 37],
  ['Al-Ahqaf', 35],
  ['Muhammad', 38],
  ['Al-Fath', 29],
  ['Al-Hujurat', 18],
  ['Qaf', 45],
  ['Adh-Dhariyat', 60],
  ['At-Tur', 49],
  ['An-Najm', 62],
  ['Al-Qamar', 55],
  ['Ar-Rahman', 78],
  ["Al-Waqi'ah", 96],
  ['Al-Hadid', 29],
  ['Al-Mujadilah', 22],
  ['Al-Hasyr', 24],
  ['Al-Mumtahanah', 13],
  ['As-Saff', 14],
  ["Al-Jumu'ah", 11],
  ['Al-Munafiqun', 11],
  ['At-Taghabun', 18],
  ['At-Talaq', 12],
  ['At-Tahrim', 12],
  ['Al-Mulk', 30],
  ['Al-Qalam', 52],
  ['Al-Haqqah', 52],
  ["Al-Ma'arij", 44],
  ['Nuh', 28],
  ['Al-Jinn', 28],
  ['Al-Muzzammil', 20],
  ['Al-Muddaththir', 56],
  ['Al-Qiyamah', 40],
  ['Al-Insan', 31],
  ['Al-Mursalat', 50],
  ["An-Naba'", 40],
  ["An-Nazi'at", 46],
  ["'Abasa", 42],
  ['At-Takwir', 29],
  ['Al-Infitar', 19],
  ['Al-Mutaffifin', 36],
  ['Al-Insyiqaq', 25],
  ['Al-Buruj', 22],
  ['At-Tariq', 17],
  ["Al-A'la", 19],
  ['Al-Ghasyiyah', 26],
  ['Al-Fajr', 30],
  ['Al-Balad', 20],
  ['Asy-Syams', 15],
  ['Al-Lail', 21],
  ['Ad-Dhuha', 11],
  ['Asy-Syarh', 8],
  ['At-Tin', 8],
  ["Al-'Alaq", 19],
  ['Al-Qadr', 5],
  ['Al-Bayyinah', 8],
  ['Az-Zalzalah', 8],
  ["Al-'Adiyat", 11],
  ["Al-Qari'ah", 11],
  ['At-Takathur', 8],
  ["Al-'Asr", 3],
  ['Al-Humazah', 9],
  ['Al-Fil', 5],
  ['Quraisy', 4],
  ["Al-Ma'un", 7],
  ['Al-Kauthar', 3],
  ['Al-Kafirun', 6],
  ['An-Nasr', 3],
  ['Al-Masad', 5],
  ['Al-Ikhlas', 4],
  ['Al-Falaq', 5],
  ['An-Nas', 6],
]

export const SURAHS: Surah[] = LIST.map(([name, ayahs], i) => ({ number: i + 1, name, ayahs }))

export const surah = (n: number): Surah | undefined => SURAHS[n - 1]

const pad = (n: number) => String(n).padStart(3, '0')

export function isValidRef(s: number, a?: number | null): boolean {
  const found = surah(s)
  if (!found || !Number.isInteger(s)) return false
  return a == null || (Number.isInteger(a) && a >= 1 && a <= found.ayahs)
}

/** Alafasy audio: one ayah, or the whole surah when `ayah` is empty. */
export function alafasyUrl(s: number, ayah?: number | null): string {
  if (!isValidRef(s, ayah)) throw new Error(`No such surah/ayah: ${s}:${ayah ?? ''}`)
  return ayah
    ? `https://everyayah.com/data/Alafasy_64kbps/${pad(s)}${pad(ayah)}.mp3`
    : `https://server8.mp3quran.net/afs/${pad(s)}.mp3`
}

/** Human label, e.g. "Quraisy 106:4" or "Surah Quraisy (106)". */
export function refLabel(s: number, ayah?: number | null): string {
  const name = surah(s)?.name ?? String(s)
  return ayah ? `${name} ${s}:${ayah}` : `Surah ${name} (${s})`
}

const plain = (name: string) =>
  name
    .toLowerCase()
    .replace(/[^a-z]/g, '')
    .replace(/^(al|an|ad|at|as|asy|az|ar|adh)/, '')

/** First surah named in a topic's range text, e.g. "Surah al-Nas – Surah al-Dhuha" → 114. Used as the picker's start. */
export function firstSurahIn(range: string): number | null {
  for (const word of range.split(/[\s–—&,]+/)) {
    const key = plain(word)
    const found = key.length > 1 && SURAHS.find((x) => plain(x.name) === key)
    if (found) return found.number
  }
  return null
}

/** Parses "106:4" as stored on an in-note play button. */
export function parseRef(ref: string): { surah: number; ayah: number } | null {
  const m = /^(\d{1,3}):(\d{1,3})$/.exec(ref)
  if (!m) return null
  const [s, a] = [Number(m[1]), Number(m[2])]
  return isValidRef(s, a) ? { surah: s, ayah: a } : null
}
