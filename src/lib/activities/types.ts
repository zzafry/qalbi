// The four sensory activities' cards, as data (CLAUDE.md "Activity cards are data in code"). Copied from the
// committee's activity files in QALBI_DEV on Drive. Qur'an text is never typed here: a card names its ayah by
// reference and the page fetches the Uthmani text from quran.com; `focus` is the part to look at, copied from that
// text so it can be highlighted (a test checks it is a real reference).

export type Text = { ms: string; en: string }

/** One ayah card: the ayah, the part to look at, and the answer shown after "Show answer". */
export type AyahCard = {
  ref: string
  focus: string
  answer: Text
  /** Extra lines under the answer: the reason, how to read it, harakat. */
  details: Text[]
}
