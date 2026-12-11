import { ActivityPage, ayahCards } from '@/components/public/activity-page'
import { HUKUM_MAD_CARDS, HUKUM_MAD_TYPES } from '@/lib/activities/hukum-mad'

export const metadata = { title: 'Tajweed GO – Blind Mouse' }

// Sight (Intermediate): the Hukum Mad cards the teams look for, with three answers to tap, in a random order. The mouse game itself is played in the room.
export default function BlindMousePage() {
  return (
    <ActivityPage
      level="intermediate"
      title="activitySight"
      hint="hukumMadHint"
      shuffle
      cards={(_, lang) => ayahCards(HUKUM_MAD_CARDS, lang, HUKUM_MAD_TYPES)}
    />
  )
}
