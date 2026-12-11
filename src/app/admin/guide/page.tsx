import { GuidePage } from '@/components/staff/guide-page'
import { ADMIN_GUIDE } from '@/lib/guides'
import { getStrings } from '@/lib/i18n'
import { requireAdmin } from '@/server/auth-guard'

export const metadata = { title: 'Panduan admin' }

export default async function AdminGuide() {
  const [, { lang, t }] = await Promise.all([requireAdmin(), getStrings()])
  return (
    <GuidePage
      back={{ href: '/admin', label: t.committee }}
      title={t.adminGuide}
      steps={ADMIN_GUIDE}
      lang={lang}
      t={t}
      isAdmin
    />
  )
}
