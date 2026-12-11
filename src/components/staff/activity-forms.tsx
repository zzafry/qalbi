import { recordActivity } from '@/app/teacher/actions'
import { ActionForm } from '@/components/ui/action-form'
import { MasterySlider } from '@/components/staff/mastery-slider'
import { SubmitButton } from '@/components/ui/submit-button'
import { ACTIVITIES, ACTIVITY_LABELS, type Activity } from '@/lib/progress'
import type { Strings } from '@/lib/strings'

type Saved = { activity: Activity; completed: boolean; mastery: number | null; note: string | null }

// One boxed section per activity (SPEC T4), numbered with its name on top: a tick, a 1-10 mastery slider and an optional observation.
export function ActivityForms({ childId, saved, t }: { childId: number; saved: Saved[]; t: Strings }) {
  return (
    <section id="activities" className="card stack">
      <h2>{t.activities}</h2>
      {ACTIVITIES.map((activity, i) => {
        const record = saved.find((s) => s.activity === activity)
        const headingId = `activity-${activity}`
        return (
          <ActionForm key={activity} action={recordActivity} className="activity-block stack-sm">
            <h3 id={headingId} className="activity-block-head">
              <span className="activity-block-num" aria-hidden>
                {i + 1}
              </span>
              {t[ACTIVITY_LABELS[activity]]}
            </h3>
            <input type="hidden" name="childId" value={childId} />
            <input type="hidden" name="activity" value={activity} />
            <label className="choice">
              <input type="checkbox" name="completed" defaultChecked={record?.completed} aria-describedby={headingId} />
              {t.completed}
            </label>
            <MasterySlider saved={record?.mastery ?? null} label={t.mastery} notRated={t.notRated} />
            <div className="row">
              <label className="grow">
                <span className="visually-hidden">{t.observation}</span>
                <input name="note" maxLength={500} placeholder={t.observation} defaultValue={record?.note ?? ''} />
              </label>
              <SubmitButton className="secondary pill" pendingLabel={t.saving}>
                {t.save}
              </SubmitButton>
            </div>
          </ActionForm>
        )
      })}
    </section>
  )
}
