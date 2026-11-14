import { Header } from '@/components/Header'
import { StaffNav } from '@/components/StaffNav'
import { requireRole } from '@/lib/auth'

// Admins can also teach (SPEC Decision 9), so they see the teacher area too.
export default async function TeacherLayout({ children }: LayoutProps<'/teacher'>) {
  const { profile } = await requireRole('teacher', 'admin')
  return (
    <>
      <Header>
        <StaffNav
          links={[
            ['/teacher', 'Dashboard'],
            ['/teacher/queue', 'Queue'],
            ['/teacher/approve', 'Approve content'],
            ['/teacher/live-log', 'Live hearings'],
            ['/teacher/day1', 'Day 1'],
            ['/teacher/day2', 'Day 2'],
            ['/teacher/logbook', 'Log Book'],
            ['/teacher/independent', 'Independent use'],
            ...(profile.role === 'admin' ? ([['/admin', 'Admin']] as [string, string][]) : []),
          ]}
        />
      </Header>
      <main className="stack wide">{children}</main>
    </>
  )
}
