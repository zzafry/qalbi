import { ActivityPage, ayahCards } from '@/components/public/activity-page'
import { RECITER_CARDS } from '@/lib/activities/reciter'

export const metadata = { title: 'Listener and Reciter' }

// Hearing (Basic): listen to the ayah, name the rule of noon sakinah or tanween. Questions come at random, each once
// per round of 10.
export default function ReciterPage() {
  return (
    <ActivityPage
      level="basic"
      title="activityHearing"
      hint="reciterHint"
      cards={(_, lang) => ayahCards(RECITER_CARDS, lang)}
      rounds
    />
  )
}
