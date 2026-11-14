import Link from 'next/link'
import { requireRole } from '@/lib/auth'
import { getStrings } from '@/lib/i18n'
import { InstallGuide } from './InstallGuide'

// P2: five large buttons.
export default async function Home() {
  const { profile } = await requireRole('participant')
  const { t } = await getStrings()
  const buttons = [
    ['/today', '📅', t.homeToday],
    ['/learn', '📖', t.homeLearn],
    ['/listen', '🎧', t.homeListen],
    ['/submit', '🎤', t.homeSubmit],
    ['/passport', '🪪', t.homePassport],
  ]
  return (
    <>
      <h1>Assalamualaikum, {profile.name}</h1>
      <p>
        {t.yourLevel}: <strong>{t[`level_${profile.level}`]}</strong>
      </p>
      <nav className="big-buttons">
        {buttons.map(([href, icon, label]) => (
          <Link key={href} href={href} className="big-button">
            <span aria-hidden>{icon}</span> {label}
          </Link>
        ))}
      </nav>
      <InstallGuide t={t} />
    </>
  )
}
