import { Check } from 'lucide-react'
import Link from 'next/link'
import { type ChildProgress, childSteps, type Stage } from '@/lib/progress'
import type { Strings } from '@/lib/strings'

const STAGES: { stage: Stage; label: keyof Strings }[] = [
  { stage: 'start', label: 'stageStart' },
  { stage: 'activities', label: 'activities' },
  { stage: 'end', label: 'stageEnd' },
]

// How far the child is: a progress bar, then the steps in three short rows (start, activities, finish). Each chip
// opens that step. Attendance has its own buttons, so it counts in the bar but has no chip. Done chips are green with
// a tick and a border, so colour isn't the only signal.
export function StepChips({ childId, progress, t }: { childId: number; progress: ChildProgress; t: Strings }) {
  const steps = childSteps(progress)
  const done = steps.filter((s) => s.done).length
  return (
    <div className="step-progress">
      <div className="progress-line">
        <progress max={steps.length} value={done} aria-label={t.stepsDone} />
        <span className="small">
          <strong>
            {done}/{steps.length}
          </strong>{' '}
          {t.stepsDone}
        </span>
      </div>
      {STAGES.map(({ stage, label }) => (
        <div key={stage} className="stage-row">
          <span className="stage-label">{t[label]}</span>
          <ul className="chips">
            {steps
              .filter((s) => s.stage === stage && s.label !== 'stepPresent')
              .map(({ label, section, done }) => (
                <li key={label}>
                  <Link href={`/teacher/child/${childId}#${section}`} className={done ? 'step-chip done' : 'step-chip'}>
                    {done && <Check size={14} aria-hidden />}
                    {t[label]}
                    <span className="visually-hidden">: {done ? t.done : t.notDone}</span>
                  </Link>
                </li>
              ))}
          </ul>
        </div>
      ))}
    </div>
  )
}
