import { Ear, Eye, Flower2, Hand } from 'lucide-react'
import Link from 'next/link'
import { AppBar } from '@/components/public/app-bar'
import { getStrings } from '@/lib/i18n'
import { LEVEL_LABELS, type Level } from '@/lib/progress'
import type { Strings } from '@/lib/strings'
import { BackLink } from '@/components/ui/back-link'

// The four sensory activities in the order of the day (programme flow §5.2), one projector page each.
const ACTIVITIES: { href: string; icon: typeof Ear; level: Level; title: keyof Strings; hint: keyof Strings }[] = [
  { href: '/play/reciter', icon: Ear, level: 'basic', title: 'activityHearing', hint: 'reciterHint' },
  { href: '/play/blind-mouse', icon: Eye, level: 'intermediate', title: 'activitySight', hint: 'hukumMadHint' },
  { href: '/play/makhraj', icon: Hand, level: 'advanced', title: 'activityTouch', hint: 'makhrajHint' },
  { href: '/play/qalqalah', icon: Flower2, level: 'advanced', title: 'activitySmell', hint: 'qalqalahHint' },
]

export default async function PlayPage() {
  const { t } = await getStrings()
  return (
    <>
      <AppBar />
      <main className="page stack projector">
        <BackLink href="/" label={t.home} />
        <div className="stack-sm">
          <h1>{t.activities}</h1>
          <p className="lead">{t.activitiesLead}</p>
        </div>
        <ol className="activity-list">
          {ACTIVITIES.map(({ href, icon: Icon, level, title, hint }) => (
            <li key={href}>
              <Link className={`tile wide-row level-${level}`} href={href}>
                <span className="icon-circle" aria-hidden>
                  <Icon size={30} />
                </span>
                <span className="stack-sm">
                  <span className={`badge level-${level}`}>{t[LEVEL_LABELS[level]]}</span>
                  {t[title]}
                  <span className="muted small">{t[hint]}</span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </main>
    </>
  )
}
