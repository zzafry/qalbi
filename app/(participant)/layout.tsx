import { Header } from '@/components/Header'
import { requireRole } from '@/lib/auth'

// No sign-out button: participants stay logged in on their device (SPEC Decision 3).
export default async function ParticipantLayout({ children }: { children: React.ReactNode }) {
  await requireRole('participant')
  return (
    <>
      <Header />
      <main className="stack">{children}</main>
    </>
  )
}
