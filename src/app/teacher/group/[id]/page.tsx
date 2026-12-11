import Link from 'next/link'
import { notFound } from 'next/navigation'
import { UserPlus } from 'lucide-react'
import { AttendanceForm } from '@/components/staff/attendance-form'
import { StaffNav } from '@/components/staff/staff-nav'
import { StepChips } from '@/components/staff/step-chips'
import { ActionForm } from '@/components/ui/action-form'
import { SubmitButton } from '@/components/ui/submit-button'
import { klDate } from '@/lib/dates'
import { getStrings } from '@/lib/i18n'
import { idSchema } from '@/lib/validation/children'
import { requireTeacher } from '@/server/auth-guard'
import { getGroupChildren } from '@/server/data/facilitation'
import { registerChild } from '../../actions'

// /teacher/group/none lists the children who have no group yet.
export default async function GroupPage({ params }: PageProps<'/teacher/group/[id]'>) {
  const { id } = await params
  const groupId = id === 'none' ? null : idSchema.safeParse(id).data
  if (groupId === undefined) notFound()
  const [user, group] = await Promise.all([requireTeacher(), getGroupChildren(groupId)])
  if (!group) notFound()
  const { t } = await getStrings()
  return (
    <main className="page stack">
      <StaffNav t={t} isAdmin={user.role === 'admin'} />
      <h1>{group.name ?? t.childrenNoGroup}</h1>
      <details className="card add-child">
        <summary>
          <UserPlus size={20} aria-hidden /> {t.addChild}
        </summary>
        <ActionForm action={registerChild} className="stack-sm">
          <input type="hidden" name="groupId" value={groupId ?? ''} />
          <p className="hint">{t.consentHint}</p>
          <label>
            {t.childName}
            <input name="name" maxLength={100} autoComplete="off" required />
          </label>
          <label>
            {t.guardianName}
            <input name="guardianName" maxLength={100} autoComplete="off" required />
          </label>
          <label>
            {t.consentDate}
            <input name="consentDate" type="date" max={klDate()} defaultValue={klDate()} required />
          </label>
          <SubmitButton pendingLabel={t.saving}>{t.addChild}</SubmitButton>
        </ActionForm>
      </details>
      {group.children.length === 0 && <p className="muted">{t.noChildrenInGroup}</p>}
      {group.children.map((child) => (
        <div key={child.id} className="card stack-sm">
          <div className="row between">
            <Link href={`/teacher/child/${child.id}`}>
              <strong>{child.name}</strong>
            </Link>
            <AttendanceForm childId={child.id} present={child.progress.present} t={t} />
          </div>
          <StepChips childId={child.id} progress={child.progress} t={t} />
        </div>
      ))}
    </main>
  )
}
