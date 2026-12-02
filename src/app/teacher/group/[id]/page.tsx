import Link from 'next/link'
import { notFound } from 'next/navigation'
import { AttendanceForm } from '@/components/staff/attendance-form'
import { StaffNav } from '@/components/staff/staff-nav'
import { StepChips } from '@/components/staff/step-chips'
import { getStrings } from '@/lib/i18n'
import { idSchema } from '@/lib/validation/children'
import { requireTeacher } from '@/server/auth-guard'
import { getGroupChildren } from '@/server/data/facilitation'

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
