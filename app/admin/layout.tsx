import { Header } from '@/components/Header'
import { StaffNav } from '@/components/StaffNav'
import { requireRole } from '@/lib/auth'

export default async function AdminLayout({ children }: LayoutProps<'/admin'>) {
  await requireRole('admin')
  return (
    <>
      <Header>
        <StaffNav
          links={[
            ['/admin', 'Admin'],
            ['/admin/participants', 'Participants'],
            ['/admin/content', 'Content'],
            ['/admin/rubric', 'Rubric'],
            ['/admin/reports', 'Reports'],
            ['/admin/privacy', 'Privacy'],
            ['/teacher', 'Teacher area'],
          ]}
        />
      </Header>
      <main className="stack wide">{children}</main>
    </>
  )
}
