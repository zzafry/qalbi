import Link from 'next/link'
import { notFound } from 'next/navigation'
import { AttendanceForm } from '@/components/staff/attendance-form'
import { StaffNav } from '@/components/staff/staff-nav'
import { StepChips } from '@/components/staff/step-chips'
import { getStrings } from '@/lib/i18n'
import { idSchema } from '@/lib/validation/children'
import { requireTeacher } from '@/server/auth-guard'
import { getChild } from '@/server/data/facilitation'

// Everything a facilitator records for one child, one section per step. The status chips link to the sections.
export default async function ChildPage({ params }: PageProps<'/teacher/child/[id]'>) {
  const id = idSchema.safeParse((await params).id)
  if (!id.success) notFound()
  const [user, child] = await Promise.all([requireTeacher(), getChild(id.data)])
  if (!child) notFound()
  const { t } = await getStrings()
  const present = child.progress.present
  return (
    <main className="page stack">
      <StaffNav t={t} isAdmin={user.role === 'admin'} />
      <Link className="back" href={`/teacher/group/${child.groupId ?? 'none'}`}>
        ← {t.backToGroup}
        {child.group && `: ${child.group.name}`}
      </Link>
      <h1>{child.name}</h1>
      <StepChips childId={child.id} progress={child.progress} t={t} />

      <section id="attendance" className="card stack-sm">
        <h2>{t.attendance}</h2>
        <p>{present === null ? t.notMarked : present ? t.present : t.absent}</p>
        <AttendanceForm childId={child.id} present={present} t={t} />
      </section>
    </main>
  )
}
