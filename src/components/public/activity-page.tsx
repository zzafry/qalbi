import Link from 'next/link'
import { AppBar } from '@/components/public/app-bar'
import { CardDeck } from '@/components/public/card-deck'
import { highlightFocus } from '@/lib/activities/highlight'
import { threeChoices } from '@/lib/activities/choices'
import type { AyahCard, Text } from '@/lib/activities/types'
import { getStrings } from '@/lib/i18n'
import type { Level } from '@/lib/progress'
import { LEVEL_LABELS } from '@/lib/progress'
import { parseRef, refLabel } from '@/lib/quran'
import type { Lang, Strings } from '@/lib/strings'
import { getAyahLines } from '@/server/quran-text'

type Card = { front: React.ReactNode; back: React.ReactNode; choices?: { label: string; correct: boolean }[] }

/** The frame shared by the four activity pages: back link, level badge, title, prompt and the card deck. */
export async function ActivityPage({
  level,
  title,
  hint,
  cards,
  sets = false,
  shuffle = false,
  rounds = false,
}: {
  level: Level
  title: keyof Strings
  hint: keyof Strings
  cards: (t: Strings, lang: Lang) => Promise<Card[]> | Card[]
  /** Number the cards as sets with a set picker in the corner. */
  sets?: boolean
  /** Show the cards in a random order on each visit. */
  shuffle?: boolean
  /** One Random button: every card once per round, in a random order (see CardDeck). */
  rounds?: boolean
}) {
  const { t, lang } = await getStrings()
  return (
    <>
      <AppBar />
      <main className="page stack projector">
        <Link className="back no-print" href="/play">
          ← {t.backToActivities}
        </Link>
        <div className="stack-sm">
          <span className={`badge level-${level}`}>{t[LEVEL_LABELS[level]]}</span>
          <h1>{t[title]}</h1>
          <p className="lead">{t[hint]}</p>
        </div>
        <CardDeck
          cards={await cards(t, lang)}
          labels={{
            showAnswer: t.showAnswer,
            hideAnswer: t.hideAnswer,
            next: t.nextCard,
            previous: t.previousCard,
            chooseAnswer: t.chooseAnswer,
            answerRight: t.answerRight,
            answerWrong: t.answerWrong,
            random: t.randomCard,
            question: t.questionWord,
          }}
          sets={sets ? { set: t.cardSet, choose: t.chooseSet } : undefined}
          shuffle={shuffle}
          rounds={rounds}
        />
      </main>
    </>
  )
}

/**
 * Cards for an ayah deck: the ayah (from quran.com) with the focus marked and a ▶ button; the answer on the back.
 * With `choicesFrom`, each card also gets three tap-to-answer options.
 * With `tones`, the options keep the pool's order and get one colour each (left to right).
 * With `fullAyahOnly`, the card shows the full ayah, large, without the word on its own above it.
 */
export async function ayahCards(
  cards: AyahCard[],
  lang: Lang,
  choicesFrom?: Text[],
  tones?: string[],
  { fullAyahOnly = false }: { fullAyahOnly?: boolean } = {},
): Promise<Card[]> {
  return Promise.all(
    cards.map(async (card, i) => {
      const ref = parseRef(card.ref)!
      // With colours, the revealed answer wears its box's colour (e.g. Qalqalah Sughra is green).
      const tone = tones?.[choicesFrom?.findIndex((c) => c.ms === card.answer.ms) ?? -1]
      const line = (await getAyahLines(ref.surah, ref.ayah))?.[0]
      return {
        choices:
          choicesFrom &&
          (tones
            ? choicesFrom.map((c, j) => ({ label: c[lang], correct: c.ms === card.answer.ms, tone: tones[j] }))
            : threeChoices(card.answer, choicesFrom, i).map((c) => ({ label: c.label[lang], correct: c.correct }))),
        front: (
          <div className="stack">
            {/* The word on its own, unless the page shows the full ayah only (it still shows if the ayah can't load). */}
            {(!fullAyahOnly || !line) && (
              <p className="focus-word" dir="rtl" lang="ar">
                {card.focus}
              </p>
            )}
            {line && (
              <p
                className={fullAyahOnly ? 'ayah-text deck-ayah big' : 'ayah-text deck-ayah'}
                lang="ar"
                dangerouslySetInnerHTML={{ __html: highlightFocus(line.text, card.focus) }}
              />
            )}
            <p className="center">
              <button type="button" className="ayah-play" data-ayah={card.ref}>
                ▶ {refLabel(ref.surah, ref.ayah)}
              </button>
            </p>
          </div>
        ),
        back: (
          <>
            <h2 className={tone ? 'answer-tone' : undefined} data-tone={tone}>
              {card.answer[lang]}
            </h2>
            <ul className="stack-sm">
              {card.details.map((d) => (
                <li key={d.ms}>{d[lang]}</li>
              ))}
            </ul>
          </>
        ),
      }
    }),
  )
}
