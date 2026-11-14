import { StaffShell } from '@/components/StaffShell'
import { requireRole } from '@/lib/auth'

export default async function AdminLayout({ children }: LayoutProps<'/admin'>) {
  await requireRole('admin')
  return <StaffShell role="admin">{children}</StaffShell>
}
