'use client'

import { UserPlus } from 'lucide-react'
import { useActionState } from 'react'
import { ConfirmButton } from '@/components/ConfirmButton'
import { LoginCard } from '@/components/LoginCard'
import { type CardResult, registerParticipant, reprintCard } from './actions'

type Row = { id: string; name: string; level: string; consent_at: string | null; consent_witness: string | null }

function Result({ result }: { result: CardResult }) {
  if (!result) return null
  if ('error' in result) return <p className="card error" role="alert">{result.error}</p>
  return <LoginCard name={result.name} url={result.url} />
}

export function Participants({ rows }: { rows: Row[] }) {
  const [registered, register, registering] = useActionState(registerParticipant, null)
  const [reprinted, reprint] = useActionState(reprintCard, null)
  const today = new Date().toISOString().slice(0, 10)

  return (
    <>
      <Result result={registered} />
      <Result result={reprinted} />
      <form action={register} className="card stack no-print">
        <div className="row">
          <span className="icon-circle" aria-hidden>
            <UserPlus size={24} />
          </span>
          <h2>Register a participant</h2>
        </div>
        <label>
          Full name
          <input name="name" required autoComplete="off" />
        </label>
        <div className="grid-2">
          <label>
            Consent date
            <input name="consent_at" type="date" required defaultValue={today} />
          </label>
          <label>
            Consent witnessed by
            <input name="consent_witness" required />
          </label>
        </div>
        <button disabled={registering}>{registering ? 'Creating…' : 'Register and make card'}</button>
      </form>

      <section className="stack no-print">
        <h2>Registered ({rows.length})</h2>
        <div className="table-wrap">
          <table className="stackable">
            <thead>
              <tr>
                <th>Name</th>
                <th>Level</th>
                <th>Consent</th>
                <th>Card</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td data-label="">
                    <strong>{r.name}</strong>
                  </td>
                  <td data-label="Level">{r.level}</td>
                  <td data-label="Consent">
                    {r.consent_at ?? '—'} {r.consent_witness && <span className="muted">({r.consent_witness})</span>}
                  </td>
                  <td data-label="Card">
                    <form action={reprint}>
                      <input type="hidden" name="id" value={r.id} />
                      <ConfirmButton
                        message={`Reprint ${r.name}'s card? Their old card will stop working.`}
                        confirmLabel="Yes, reprint"
                        pendingLabel="Making card…"
                      >
                        Reprint card
                      </ConfirmButton>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  )
}
