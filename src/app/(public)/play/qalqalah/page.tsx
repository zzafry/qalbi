import { ActivityPage, ayahCards } from '@/components/public/activity-page'
import { QALQALAH_CARDS } from '@/lib/activities/qalqalah'

export const metadata = { title: 'Scent to Sifat' }

// Smell (Advanced): which qalqalah is each word?
export default function QalqalahPage() {
  return (
    <ActivityPage
      level="advanced"
      title="activitySmell"
      hint="qalqalahHint"
      cards={(_, lang) => ayahCards(QALQALAH_CARDS, lang)}
    />
  )
}
