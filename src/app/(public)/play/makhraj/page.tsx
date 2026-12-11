import Image from 'next/image'
import { ActivityPage } from '@/components/public/activity-page'
import { MAKHRAJ_PLACES, MAKHRAJ_SETS, PLACE_LABELS } from '@/lib/activities/makhraj'
import { FIGURES } from '@/lib/figures'

export const metadata = { title: 'Mystery Makhraj' }

// Touch (Advanced): six letters per card; the answer sorts them into the five places, each with the module's diagram.
export default function MakhrajPage() {
  return (
    <ActivityPage
      level="advanced"
      title="activityTouch"
      hint="makhrajHint"
      sets
      cards={(_, lang) =>
        MAKHRAJ_SETS.map((set) => ({
          front: (
            <ul className="letter-grid" dir="rtl" lang="ar">
              {set.letters.map((l, i) => (
                <li key={i}>{l}</li>
              ))}
            </ul>
          ),
          back: (
            <ul className="makhraj-answer">
              {MAKHRAJ_PLACES.map((place) => (
                <li key={place}>
                  <Image src={FIGURES[place].src} alt="" width={FIGURES[place].width} height={FIGURES[place].height} />
                  <strong>{PLACE_LABELS[place].name}</strong>
                  <span className="muted small">{PLACE_LABELS[place][lang]}</span>
                  <span className="makhraj-letters" dir="rtl" lang="ar">
                    {set.answer[place].join(' ')}
                  </span>
                </li>
              ))}
            </ul>
          ),
        }))
      }
    />
  )
}
