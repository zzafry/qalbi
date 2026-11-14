import Link from 'next/link'
import { requireRole } from '@/lib/auth'

// T1: pending submissions and where each participant is.
export default async function TeacherDashboard() {
  const { supabase, profile } = await requireRole('teacher', 'admin')
  const [pending, participants] = await Promise.all([
    supabase.from('submissions').select('id', { count: 'exact', head: true }).eq('status', 'submitted'),
    supabase.from('profiles').select('id, name, level').eq('role', 'participant').order('name'),
  ])
  return (
    <>
      <h1>Assalamualaikum, {profile.name}</h1>
      <Link href="/teacher/queue" className="card">
        <strong>{pending.count ?? 0} recording(s) waiting for review →</strong>
      </Link>
      <h2>Participants ({participants.data?.length ?? 0})</h2>
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Level</th>
          </tr>
        </thead>
        <tbody>
          {participants.data?.map((p) => (
            <tr key={p.id}>
              <td>{p.name}</td>
              <td>{p.level}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )
}
