import { Check, Circle } from 'lucide-react'
import Link from 'next/link'
import { type ChildProgress, childSteps } from '@/lib/progress'
import type { Strings } from '@/lib/strings'

// One chip per step of the day. Done chips are green with a tick, so colour isn't the only signal.
export function StepChips({ childId, progress, t }: { childId: number; progress: ChildProgress; t: Strings }) {
  return (
    <ul className="chips">
      {childSteps(progress).map(({ label, section, done }) => (
        <li key={label}>
          <Link href={`/teacher/child/${childId}#${section}`} className={done ? 'badge' : 'badge grey'}>
            {done ? <Check size={14} aria-hidden /> : <Circle size={14} aria-hidden />}
            {t[label]}
            <span className="visually-hidden">: {done ? t.done : t.notDone}</span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
