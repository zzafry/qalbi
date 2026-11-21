import { CircleCheck } from 'lucide-react'
import { AssessmentFields } from '@/components/AssessmentFields'
import { AutoSubmitForm } from '@/components/AutoSubmitForm'
import { SubmitButton } from '@/components/SubmitButton'
import { requireRole } from '@/lib/auth'
import { getChecklists } from '@/lib/checkpoint'
import { type Level, LEVEL_LABEL } from '@/lib/progression'
import { saveHearing } from './actions'

const SESSION_LABEL: Record<string, string> = { day1: 'Day 1', online1: 'Online 1', online2: 'Online 2', online3: 'Online 3', online4: 'Online 4', day2: 'Day 2' }

// T5: live hearings at Online 1, Online 3 and Day 2, plus results typed in later from paper (source "paper").
// Also used for the Day 1 baseline (?source=baseline&session=day1).
export default async function LiveLog({ searchParams }: PageProps<'/teacher/live-log'>) {
  const { supabase } = await requireRole('teacher', 'admin')
  const q = (await searchParams) as { participant?: string; source?: string; session?: string; saved?: string }
  const source = q.source === 'paper' || q.source === 'baseline' ? q.source : 'live'
  const session = q.session && SESSION_LABEL[q.session] ? q.session : source === 'baseline' ? 'day1' : 'online1'

  const [{ data: participants }, { data: topics }, { data: recent }] = await Promise.all([
    supabase.from('profiles').select('id, name, level').eq('role', 'participant').order('name'),
    supabase.from('topics').select('id, title_en, level').order('id'),
    supabase
      .from('assessments')
      .select('id, source, session, decision, checkpoint, created_at, profiles!assessments_participant_id_fkey(name)')
      .in('source', ['live', 'paper', 'baseline'])
      .order('created_at', { ascending: false })
      .limit(15),
  ])
  const chosen = (participants ?? []).find((p) => p.id === q.participant) as { id: string; name: string; level: Level } | undefined
  const [criteria, checklists] = chosen
    ? await Promise.all([
        supabase.from('rubric_criteria').select('id, name_en, name_ms, max_score').eq('active', true).order('position'),
        getChecklists(supabase, [chosen]),
      ])
    : [null, null]

  return (
    <>
      <div className="stack-sm">
        <h1>{source === 'baseline' ? 'Day 1 baseline' : 'Live & paper hearings'}</h1>
        <p className="muted">
          {source === 'baseline'
            ? 'Record each attendee’s starting recitation. A decision is optional.'
            : 'Record a live hearing, or type in a result from a paper assessment. It counts toward the participant’s checkpoint checklist.'}
        </p>
      </div>
      {q.saved && (
        <p className="card soft success row" role="status">
          <CircleCheck aria-hidden /> Saved.
        </p>
      )}

      <AutoSubmitForm className="card grid-2">
        <label>
          Participant
          <select name="participant" defaultValue={chosen?.id ?? ''} required>
            <option value="" disabled>
              Choose…
            </option>
            {participants?.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({LEVEL_LABEL[p.level as Level]})
              </option>
            ))}
          </select>
        </label>
        <label>
          Session
          <select name="session" defaultValue={session}>
            {Object.entries(SESSION_LABEL).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        {source !== 'baseline' && (
          <label>
            Type
            <select name="source" defaultValue={source}>
              <option value="live">Live hearing</option>
              <option value="paper">Paper result (entered later)</option>
            </select>
          </label>
        )}
        {source === 'baseline' && <input type="hidden" name="source" value="baseline" />}
        <button className="secondary" style={{ alignSelf: 'end' }}>
          Open form
        </button>
      </AutoSubmitForm>

      {chosen && criteria && (
        <form action={saveHearing} className="stack">
          <input type="hidden" name="participant_id" value={chosen.id} />
          <input type="hidden" name="source" value={source} />
          <input type="hidden" name="session" value={session} />
          <h2>
            {chosen.name} · {SESSION_LABEL[session]} · {source}
          </h2>
          <label>
            Topic heard <span className="hint">optional</span>
            <select name="topic_id" defaultValue="">
              <option value="">Whole level / not one topic</option>
              {topics
                ?.filter((t) => source === 'baseline' || t.level === chosen.level)
                .map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.id}. {t.title_en}
                  </option>
                ))}
            </select>
          </label>
          <AssessmentFields
            criteria={criteria.data ?? []}
            level={chosen.level}
            checklist={checklists?.get(chosen.id)}
            allowCheckpoint={source !== 'baseline'}
            decisionRequired={source !== 'baseline'}
          />
          <SubmitButton className="big" pendingLabel="Saving…">
            Save
          </SubmitButton>
        </form>
      )}

      <section className="stack">
        <h2>Recently recorded</h2>
        <div className="table-wrap">
          <table className="stackable">
            <thead>
              <tr>
                <th>Participant</th>
                <th>Session</th>
                <th>Type</th>
                <th>Decision</th>
                <th>When</th>
              </tr>
            </thead>
            <tbody>
              {(recent ?? []).map((r) => (
                <tr key={r.id}>
                  <td data-label="Participant">{(r.profiles as unknown as { name: string } | null)?.name}</td>
                  <td data-label="Session">{r.session ? SESSION_LABEL[r.session] : '—'}</td>
                  <td data-label="Type">{r.source}</td>
                  <td data-label="Decision">{r.decision?.replace('_', ' ') ?? '—'}</td>
                  <td data-label="When">{new Date(r.created_at).toLocaleDateString('en-MY')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  )
}
