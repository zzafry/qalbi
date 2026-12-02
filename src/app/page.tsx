import { BookOpenText } from 'lucide-react'
import { AppBar } from '@/components/public/app-bar'
import { getStrings } from '@/lib/i18n'

export default async function Welcome() {
  const { t } = await getStrings()
  return (
    <>
      <AppBar />
      <main className="page center">
        <div className="welcome-art" aria-hidden>
          <BookOpenText size={64} />
        </div>
        <div className="stack-sm">
          <h1>{t.appName}</h1>
          <p className="lead muted">{t.tagline}</p>
        </div>
        <p className="lead">{t.updating}</p>
      </main>
    </>
  )
}
