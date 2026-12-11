import { GuidePage } from '@/components/staff/guide-page'
import { TEACHER_GUIDE } from '@/lib/guides'
import { getStrings } from '@/lib/i18n'
import { requireTeacher } from '@/server/auth-guard'

export const metadata = { title: 'Panduan guru' }

export default async function TeacherGuide() {
  const [user, { lang, t }] = await Promise.all([requireTeacher(), getStrings()])
  return (
    <GuidePage
      back={{ href: '/teacher', label: t.myGroups }}
      title={t.teacherGuide}
      steps={TEACHER_GUIDE}
      lang={lang}
      t={t}
      isAdmin={user.role === 'admin'}
    />
  )
}
