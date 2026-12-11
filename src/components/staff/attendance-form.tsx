import { Check, X } from 'lucide-react'
import { markAttendance } from '@/app/teacher/actions'
import { ActionForm } from '@/components/ui/action-form'
import { SubmitButton } from '@/components/ui/submit-button'
import type { Strings } from '@/lib/strings'

// Two side-by-side buttons, Present and Absent; the current answer is filled in. One tap sets it, and tapping the
// other one fixes a wrong tap.
export function AttendanceForm({ childId, present, t }: { childId: number; present: boolean | null; t: Strings }) {
  const options = [
    { value: true, label: t.present, icon: Check, tone: 'present' },
    { value: false, label: t.absent, icon: X, tone: 'absent' },
  ]
  return (
    <div className="attendance-toggle" role="group" aria-label={t.attendance}>
      {options.map(({ value, label, icon: Icon, tone }) => (
        <ActionForm key={tone} action={markAttendance}>
          <input type="hidden" name="childId" value={childId} />
          <input type="hidden" name="present" value={String(value)} />
          <SubmitButton
            className={`attendance-option ${tone}${present === value ? ' selected' : ''}`}
            pendingLabel={t.saving}
            aria-pressed={present === value}
          >
            <Icon size={18} aria-hidden /> {label}
          </SubmitButton>
        </ActionForm>
      ))}
    </div>
  )
}
