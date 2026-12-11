import { ActivityPage, ayahCards } from '@/components/public/activity-page'
import { RECITER_CARDS, RECITER_TYPES } from '@/lib/activities/reciter'

export const metadata = { title: 'Listener and Reciter' }

// Hearing (Basic): the reciter reads the ayah from the screen, the listener names the rule, and the reciter taps it.
// Questions come at random, each once per round of 10.
export default function ReciterPage() {
  return (
    <ActivityPage
      level="basic"
      title="activityHearing"
      hint="reciterHint"
      cards={(_, lang) => ayahCards(RECITER_CARDS, lang, RECITER_TYPES, undefined, { fullAyahOnly: true })}
      rounds
    />
  )
}
