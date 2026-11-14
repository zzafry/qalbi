'use client'

import { useActionState } from 'react'
import { LoginCard } from '@/components/LoginCard'
import { type CardResult, registerParticipant, reprintCard } from './actions'

type Row = { id: string; name: string; level: string; consent_at: string | null; consent_witness: string | null }

function Result({ result }: { result: CardResult }) {
  if (!result) return null
  if ('error' in result) return <p className="error" role="alert">{result.error}</p>
  return <LoginCard name={result.name} url={result.url} />
}

export function Participants({ rows }: { rows: Row[] }) {
  const [registered, register, registering] = useActionState(registerParticipant, null)
  const [reprinted, reprint, reprinting] = useActionState(reprintCard, null)

  return (
    <>
      <Result result={registered} />
      <Result result={reprinted} />
      <form action={register} className="card stack no-print">
        <h2>Register a participant</h2>
        <label>
          Full name
          <input name="name" required />
        </label>
        <label>
          Consent date
          <input name="consent_at" type="date" required />
        </label>
        <label>
          Consent witnessed by
          <input name="consent_witness" required />
        </label>
        <button disabled={registering}>{registering ? 'Creating…' : 'Register and make card'}</button>
      </form>
      <table className="no-print">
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
              <td>{r.name}</td>
              <td>{r.level}</td>
              <td>
                {r.consent_at} {r.consent_witness && `(${r.consent_witness})`}
              </td>
              <td>
                <form
                  action={reprint}
                  onSubmit={(e) => {
                    if (!confirm(`Reprint ${r.name}'s card? Their old card will stop working.`)) e.preventDefault()
                  }}
                >
                  <input type="hidden" name="id" value={r.id} />
                  <button className="secondary" disabled={reprinting}>
                    Reprint
                  </button>
                </form>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )
}
