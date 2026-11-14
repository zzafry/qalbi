import { StaffShell } from '@/components/StaffShell'
import { requireRole } from '@/lib/auth'

export default async function TeacherLayout({ children }: LayoutProps<'/teacher'>) {
  const { profile } = await requireRole('teacher', 'admin')
  return <StaffShell role={profile.role}>{children}</StaffShell>
}
