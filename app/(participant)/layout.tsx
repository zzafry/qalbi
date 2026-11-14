import { AppBar } from '@/components/AppBar'
import { TabBar } from '@/components/TabBar'
import { requireRole } from '@/lib/auth'
import { getStrings } from '@/lib/i18n'

// No sign-out button: participants stay logged in on their device (SPEC Decision 3).
export default async function ParticipantLayout({ children }: { children: React.ReactNode }) {
  await requireRole('participant')
  const { t } = await getStrings()
  return (
    <>
      <AppBar />
      <main className="page with-tabs">{children}</main>
      <TabBar labels={[t.navHome, t.navLearn, t.navListen, t.navSend, t.navPassport]} />
    </>
  )
}
