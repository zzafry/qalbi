import { markAttendance } from '@/app/teacher/actions'
import { ActionForm } from '@/components/ui/action-form'
import { SubmitButton } from '@/components/ui/submit-button'
import type { Strings } from '@/lib/strings'

// One tap: not marked or absent → present; present → absent (to undo a wrong tap).
export function AttendanceForm({ childId, present, t }: { childId: number; present: boolean | null; t: Strings }) {
  return (
    <ActionForm action={markAttendance}>
      <input type="hidden" name="childId" value={childId} />
      <input type="hidden" name="present" value={String(present !== true)} />
      <SubmitButton className={present ? 'secondary pill' : 'pill'} pendingLabel={t.saving}>
        {present ? t.markAbsent : t.markPresent}
      </SubmitButton>
    </ActionForm>
  )
}
