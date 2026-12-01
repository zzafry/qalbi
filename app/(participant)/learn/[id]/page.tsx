import { Headphones } from 'lucide-react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Notes } from '@/components/Notes'
import { requireRole } from '@/lib/auth'
import { getStrings } from '@/lib/i18n'
import { isUnlocked } from '@/lib/progression'
import { BackHome } from '../../BackHome'

export default async function TopicNotes({ params }: PageProps<'/learn/[id]'>) {
  const { id } = await params
  const { supabase, profile } = await requireRole('participant')
  const { lang, t } = await getStrings()
  const { data: topic } = await supabase.from('topics').select('*').eq('id', Number(id)).maybeSingle()
  if (!topic || !isUnlocked(topic.level, profile.level)) notFound()
  return (
    <>
      <BackHome href="/learn" />
      <div className="stack-sm">
        <span className="badge">{t[`level_${topic.level as 'basic'}`]}</span>
        <h1>{topic[`title_${lang}`]}</h1>
        <p className="muted">{topic.surah_range}</p>
      </div>
      <article className="card">
        <Notes value={topic[`notes_${lang}`]} className="lead" />
      </article>
      <Link href="/listen" className="button secondary no-print">
        <Headphones size={24} aria-hidden /> {t.homeListen}
      </Link>
    </>
  )
}
