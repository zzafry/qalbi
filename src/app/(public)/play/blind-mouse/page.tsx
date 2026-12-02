import { Mouse } from 'lucide-react'
import { AppBar } from '@/components/public/app-bar'
import { getStrings } from '@/lib/i18n'

// SPEC U4 / Decision 7: the page only. The game is built once the games team confirms the rules (Open Question 3).
export default async function BlindMousePage() {
  const { t } = await getStrings()
  return (
    <>
      <AppBar />
      <main className="page center stack projector">
        <span className="badge level-intermediate">{t.blindMouseActivity}</span>
        <div className="welcome-art" aria-hidden>
          <Mouse size={64} />
        </div>
        <h1>{t.blindMouseTitle}</h1>
        <p className="lead">{t.comingSoon}</p>
        <p className="muted">{t.blindMouseHint}</p>
      </main>
    </>
  )
}
