import { ActivityPage, ayahCards } from '@/components/public/activity-page'
import { QALQALAH_CARDS, QALQALAH_TYPES } from '@/lib/activities/qalqalah'

export const metadata = { title: 'Scent to Sifat' }

// Smell (Advanced): which qalqalah is each word? Tap its colour (Sughra green, Kubra blue, Akbar red). Questions come
// at random, each once per round of 15, with no audio.
export default function QalqalahPage() {
  return (
    <ActivityPage
      level="advanced"
      title="activitySmell"
      hint="qalqalahHint"
      cards={(_, lang) => ayahCards(QALQALAH_CARDS, lang, QALQALAH_TYPES, ['green', 'blue', 'red'], { audio: false })}
      rounds
    />
  )
}
