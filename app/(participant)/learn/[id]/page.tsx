import { notFound } from 'next/navigation'
import { requireRole } from '@/lib/auth'
import { getStrings } from '@/lib/i18n'
import { isUnlocked } from '@/lib/progression'
import { BackHome } from '../../BackHome'

export default async function TopicNotes({ params }: PageProps<'/learn/[id]'>) {
  const { id } = await params
  const { supabase, profile } = await requireRole('participant')
  const { lang } = await getStrings()
  const { data: topic } = await supabase.from('topics').select('*').eq('id', Number(id)).maybeSingle()
  if (!topic || !isUnlocked(topic.level, profile.level)) notFound()
  return (
    <>
      <BackHome href="/learn" />
      <h1>{topic[`title_${lang}`]}</h1>
      <p className="muted">{topic.surah_range}</p>
      <article className="notes">{topic[`notes_${lang}`]}</article>
    </>
  )
}
