import { requireRole } from '@/lib/auth'
import { getStrings } from '@/lib/i18n'
import { isUnlocked, type Decision, type Level } from '@/lib/progression'
import { BackHome } from '../BackHome'

type Topic = { id: number; level: Level; title_ms: string; title_en: string }
type Assessment = { id: string; topic_id: number | null; decision: Decision | null; feedback: string | null; created_at: string }

// P8: level, status per topic and teacher feedback. The programme feedback form joins later (Task 19).
export default async function Passport() {
  const { supabase, profile } = await requireRole('participant')
  const { lang, t } = await getStrings()
  const [topicsRes, assessmentsRes, pendingRes] = await Promise.all([
    supabase.from('topics').select('id, level, title_ms, title_en').order('id'),
    supabase.from('assessments').select('id, topic_id, decision, feedback, created_at').order('created_at', { ascending: false }),
    supabase.from('submissions').select('topic_id').eq('status', 'submitted'),
  ])
  const topics = ((topicsRes.data ?? []) as Topic[]).filter((topic) => isUnlocked(topic.level, profile.level))
  const assessments = (assessmentsRes.data ?? []) as Assessment[]
  const pending = new Set((pendingRes.data ?? []).map((s) => s.topic_id))

  function status(topicId: number) {
    const latest = assessments.find((a) => a.topic_id === topicId && a.decision)
    if (latest) return t[`decision_${latest.decision!}`]
    return pending.has(topicId) ? t.status_submitted : '—'
  }

  return (
    <>
      <BackHome />
      <h1>{t.passportTitle}</h1>
      <p className="lead">
        {profile.name} · {t.yourLevel}: <strong>{t[`level_${profile.level}`]}</strong>
      </p>
      <table>
        <tbody>
          {topics.map((topic) => (
            <tr key={topic.id}>
              <td>{topic[`title_${lang}`]}</td>
              <td>{status(topic.id)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <h2>{t.teacherFeedback}</h2>
      {assessments.filter((a) => a.feedback).length === 0 && <p>{t.noAssessments}</p>}
      {assessments
        .filter((a) => a.feedback)
        .map((a) => (
          <div key={a.id} className="card">
            <span className="muted">{new Date(a.created_at).toLocaleDateString(lang === 'ms' ? 'ms-MY' : 'en-MY')}</span>
            <p>{a.feedback}</p>
          </div>
        ))}
    </>
  )
}
