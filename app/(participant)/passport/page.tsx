import { Check, ClipboardPen, MessageSquareHeart } from 'lucide-react'
import Link from 'next/link'
import { requireRole } from '@/lib/auth'
import { getStrings } from '@/lib/i18n'
import { type Decision, isUnlocked, type Level, LEVELS } from '@/lib/progression'

type Topic = { id: number; level: Level; title_ms: string; title_en: string }
type Assessment = { id: string; topic_id: number | null; decision: Decision | null; feedback: string | null; created_at: string }

const BADGE: Record<Decision, string> = { proficient: '', further_practice: 'gold', individual_guidance: 'red' }

// P8: level, status per topic, teacher feedback, improvement areas and (after the final assessment) the feedback form.
export default async function Passport() {
  const { supabase, profile } = await requireRole('participant')
  const { lang, t } = await getStrings()
  const [topicsRes, assessmentsRes, pendingRes, followup, form] = await Promise.all([
    supabase.from('topics').select('id, level, title_ms, title_en').order('id'),
    supabase.from('assessments').select('id, topic_id, decision, feedback, created_at').order('created_at', { ascending: false }),
    supabase.from('submissions').select('topic_id').eq('status', 'submitted'),
    supabase.from('followups').select('improvement_areas, follow_up_date').eq('participant_id', profile.id).maybeSingle(),
    supabase.from('feedback_forms').select('participant_id').eq('participant_id', profile.id).maybeSingle(),
  ])
  const topics = ((topicsRes.data ?? []) as Topic[]).filter((topic) => isUnlocked(topic.level, profile.level))
  const assessments = (assessmentsRes.data ?? []) as Assessment[]
  const pending = new Set((pendingRes.data ?? []).map((s) => s.topic_id))
  const levelIndex = LEVELS.indexOf(profile.level)
  const date = (d: string) => new Date(d).toLocaleDateString(lang === 'ms' ? 'ms-MY' : 'en-MY', { day: 'numeric', month: 'long', year: 'numeric' })

  function status(topicId: number) {
    const latest = assessments.find((a) => a.topic_id === topicId && a.decision)
    if (latest) return <span className={`badge ${BADGE[latest.decision!]}`}>{t[`decision_${latest.decision!}`]}</span>
    return pending.has(topicId) ? <span className="badge gold">{t.status_submitted}</span> : <span className="badge grey">{t.status_none}</span>
  }

  return (
    <>
      <div className="stack-sm">
        <h1>{t.passportTitle}</h1>
        <p className="lead">{profile.name}</p>
      </div>

      <section className="card stack">
        <h2>{t.journey}</h2>
        <ol className="levels" style={{ listStyle: 'none', padding: 0, margin: 0 }}>
          {LEVELS.map((level, i) => (
            <li key={level} className={`level-step ${i < levelIndex ? 'done' : ''} ${i === levelIndex ? 'current' : ''}`} aria-current={i === levelIndex ? 'step' : undefined}>
              <span className="dot">{i < levelIndex ? <Check size={22} aria-hidden /> : i + 1}</span>
              {t[`level_${level}`]}
            </li>
          ))}
        </ol>
      </section>

      {profile.level === 'graduated' && !form.data && (
        <Link href="/feedback" className="tile wide no-print">
          <span className="icon-circle" aria-hidden>
            <MessageSquareHeart size={28} />
          </span>
          {t.feedbackCta}
        </Link>
      )}

      <section className="stack">
        <h2 className="section-title">{t.topicsTitle}</h2>
        <div className="card stack" style={{ padding: 0, gap: 0 }}>
          {topics.map((topic, i) => (
            <div key={topic.id} className="row between" style={{ padding: 'var(--space-4) var(--space-5)', borderTop: i ? '1px solid var(--line)' : 0 }}>
              <span>{topic[`title_${lang}`]}</span>
              {status(topic.id)}
            </div>
          ))}
        </div>
      </section>

      {followup.data?.improvement_areas && (
        <section className="card gold stack-sm">
          <div className="row">
            <ClipboardPen size={24} aria-hidden />
            <h2>{t.improvementTitle}</h2>
          </div>
          <p className="notes">{followup.data.improvement_areas}</p>
          {followup.data.follow_up_date && (
            <p>
              {t.followUpDate}: <strong>{date(followup.data.follow_up_date)}</strong>
            </p>
          )}
        </section>
      )}

      <section className="stack">
        <h2 className="section-title">{t.teacherFeedback}</h2>
        {assessments.filter((a) => a.feedback).length === 0 && <p className="muted">{t.noAssessments}</p>}
        {assessments
          .filter((a) => a.feedback)
          .map((a) => (
            <div key={a.id} className="card stack-sm">
              <span className="muted small">{date(a.created_at)}</span>
              <p className="notes">{a.feedback}</p>
            </div>
          ))}
      </section>
    </>
  )
}
