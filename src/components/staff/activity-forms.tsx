import { recordActivity } from '@/app/teacher/actions'
import { ActionForm } from '@/components/ui/action-form'
import { SubmitButton } from '@/components/ui/submit-button'
import { ACTIVITIES, type Activity } from '@/lib/progress'
import type { Strings } from '@/lib/strings'

const LABELS: Record<Activity, keyof Strings> = {
  qalbi_intro: 'activityQalbiIntro',
  hearing: 'activityHearing',
  sight: 'activitySight',
  touch: 'activityTouch',
  smell: 'activitySmell',
  group_recitation: 'activityRecitation',
}

type Saved = { activity: Activity; completed: boolean; note: string | null }

// One small form per activity (SPEC T4): a tick and an optional observation.
export function ActivityForms({ childId, saved, t }: { childId: number; saved: Saved[]; t: Strings }) {
  return (
    <section id="activities" className="card stack">
      <h2>{t.activities}</h2>
      {ACTIVITIES.map((activity) => {
        const record = saved.find((s) => s.activity === activity)
        return (
          <ActionForm key={activity} action={recordActivity} className="stack-sm">
            <input type="hidden" name="childId" value={childId} />
            <input type="hidden" name="activity" value={activity} />
            <label className="choice">
              <input type="checkbox" name="completed" defaultChecked={record?.completed} />
              {t[LABELS[activity]]}
            </label>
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
