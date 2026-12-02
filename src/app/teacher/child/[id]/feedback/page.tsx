import Link from 'next/link'
import { notFound } from 'next/navigation'
import { FeedbackForm } from '@/components/staff/feedback-form'
import { getStrings } from '@/lib/i18n'
import { idSchema } from '@/lib/validation/children'
import { getChild } from '@/server/data/facilitation'

// Handed to the child on the facilitator's phone, so it has no staff menu.
export default async function FeedbackPage({ params }: PageProps<'/teacher/child/[id]/feedback'>) {
  const id = idSchema.safeParse((await params).id)
  if (!id.success) notFound()
  const child = await getChild(id.data)
  if (!child) notFound()
  const { t } = await getStrings()
  return (
    <main className="page stack">
      <h1>{t.feedbackTitle}</h1>
      <p className="lead">{child.name}</p>
      {child.feedback && <p className="badge">{t.thankYou}</p>}
      <FeedbackForm childId={child.id} saved={child.feedback?.answers} t={t} />
      <Link className="back" href={`/teacher/child/${child.id}#feedback`}>
        ← {child.name}
      </Link>
    </main>
  )
}
