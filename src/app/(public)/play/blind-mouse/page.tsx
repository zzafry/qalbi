import { ActivityPage, ayahCards } from '@/components/public/activity-page'
import { HUKUM_MAD_CARDS, HUKUM_MAD_TYPES } from '@/lib/activities/hukum-mad'

export const metadata = { title: 'Tajweed GO – Blind Mouse' }

// Sight (Intermediate): the Hukum Mad cards the teams look for, with three answers to tap. Questions come at random,
// each once per round of 15, with no audio (it's a seeing game). The mouse game itself is played in the room.
export default function BlindMousePage() {
  return (
    <ActivityPage
      level="intermediate"
      title="activitySight"
      hint="hukumMadHint"
      rounds
      cards={(_, lang) => ayahCards(HUKUM_MAD_CARDS, lang, HUKUM_MAD_TYPES, undefined, { audio: false })}
    />
  )
}
