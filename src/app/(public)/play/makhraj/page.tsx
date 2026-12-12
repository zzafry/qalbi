import Link from 'next/link'
import { AppBar } from '@/components/public/app-bar'
import { MakhrajGame } from '@/components/public/makhraj-game'
import { MAKHRAJ_PLACES, MAKHRAJ_SETS, PLACE_LABELS } from '@/lib/activities/makhraj'
import { FIGURES } from '@/lib/figures'
import { getStrings } from '@/lib/i18n'
import { LEVEL_LABELS } from '@/lib/progress'

export const metadata = { title: 'Mystery Makhraj' }

// Touch (Advanced): touch a letter card in the room, tap that letter, then tap where it comes from (each place with
// the module's diagram).
export default async function MakhrajPage() {
  const { t, lang } = await getStrings()
  return (
    <>
      <AppBar />
      <main className="page stack projector">
        <Link className="back no-print" href="/play">
          ← {t.backToActivities}
        </Link>
        <div className="stack-sm">
          <span className="badge level-advanced">{t[LEVEL_LABELS.advanced]}</span>
          <h1>{t.activityTouch}</h1>
          <p className="lead">{t.makhrajHint}</p>
        </div>
        <MakhrajGame
          sets={MAKHRAJ_SETS}
          places={MAKHRAJ_PLACES.map((key) => ({
            key,
            name: PLACE_LABELS[key].name,
            meaning: PLACE_LABELS[key][lang],
            ...FIGURES[key],
          }))}
          labels={{
            set: t.cardSet,
            chooseSet: t.chooseSet,
            pickLetter: t.makhrajPickLetter,
            pickPlace: t.makhrajPickPlace,
            right: t.answerRight,
            wrong: t.answerWrong,
            nextLetter: t.nextLetter,
            otherLetter: t.otherLetter,
            setDone: t.makhrajSetDone,
          }}
        />
      </main>
    </>
  )
}
