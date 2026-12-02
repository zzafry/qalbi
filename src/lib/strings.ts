// All participant-facing text. Edit wording here; every key must exist in both languages.
const ms = {
  appName: 'QALBI',
  tagline: "Teman Al-Qur'an Digital",
  updating: 'QALBI sedang dikemas kini untuk program baharu. Sila kembali tidak lama lagi.',
  switchLanguage: 'English',
  print: 'Cetak',
  play: 'Main',
  pause: 'Jeda',
  replay: 'Ulang dari awal',
}

const en: Record<keyof typeof ms, string> = {
  appName: 'QALBI',
  tagline: "Digital Qur'an Companion",
  updating: 'QALBI is being updated for the new programme. Please check back soon.',
  switchLanguage: 'Bahasa Melayu',
  print: 'Print',
  play: 'Play',
  pause: 'Pause',
  replay: 'Play from the start',
}

export type Lang = 'ms' | 'en'
export type Strings = typeof ms
export const strings = { ms, en }
