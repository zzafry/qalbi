import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ChevronRight, UserPlus } from 'lucide-react'
import { AttendanceForm } from '@/components/staff/attendance-form'
import { StaffNav } from '@/components/staff/staff-nav'
import { ChildSearch } from '@/components/staff/child-search'
import { StepChips } from '@/components/staff/step-chips'
import { ActionForm } from '@/components/ui/action-form'
import { SubmitButton } from '@/components/ui/submit-button'
import { klDate } from '@/lib/dates'
import { getStrings } from '@/lib/i18n'
import { idSchema } from '@/lib/validation/children'
import { requireTeacher } from '@/server/auth-guard'
import { getGroupChildren } from '@/server/data/facilitation'
import { registerChild } from '../../actions'
import { BackLink } from '@/components/ui/back-link'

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
      <BackLink href="/teacher" label={t.myGroups} />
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
      {group.children.length > 0 && (
        <ChildSearch
          label={t.searchChild}
          noMatch={t.noChildMatch}
          items={group.children.map((child) => {
            const present = child.progress.present
            const status = present === null ? 'unmarked' : present ? 'present' : 'absent'
            return {
              id: child.id,
              name: child.name,
              card: (
                <article className={`card child-card ${status}`}>
                  <Link className="child-card-head" href={`/teacher/child/${child.id}`}>
                    <span className="child-avatar" aria-hidden>
                      {child.name.trim().charAt(0).toUpperCase()}
                    </span>
                    <span className="child-card-name">
                      <strong>{child.name}</strong>
                      <span className={`attendance-status ${status}`}>
                        {present === null ? t.notMarked : present ? t.present : t.absent}
                      </span>
                    </span>
                    <ChevronRight size={22} aria-hidden />
                  </Link>
                  <StepChips childId={child.id} progress={child.progress} t={t} />
                  <AttendanceForm childId={child.id} present={present} t={t} />
                </article>
              ),
            }
          })}
        />
      )}
    </main>
  )
}
