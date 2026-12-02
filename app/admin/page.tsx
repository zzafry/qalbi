import { BarChart3, ChevronRight, Settings, ShieldCheck, SquarePen, Star, Users } from 'lucide-react'
import Link from 'next/link'
import { requireRole } from '@/lib/auth'

const sections = [
  ['/admin/participants', Users, 'Participants', 'Register with consent, print and reprint QR cards'],
  ['/teacher/content', SquarePen, 'Content', 'Topic notes, model audio links and extra exercises'],
  ['/admin/rubric', Star, 'Rubric', 'Assessment criteria and score scale'],
  ['/admin/reports', BarChart3, 'Reports', 'KPIs, graduation list, CSV and print'],
  ['/admin/privacy', ShieldCheck, 'Privacy', 'Delete recordings on request or after retention'],
  ['/admin/settings', Settings, 'Settings', 'Daily practice target'],
] as const

export default async function AdminHome() {
  const { supabase } = await requireRole('admin')
  const [participants, waiting] = await Promise.all([
    supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('role', 'participant'),
    supabase.from('topics').select('id', { count: 'exact', head: true }).is('approved_by', null),
  ])
  return (
    <>
      <h1>Admin</h1>
      <div className="stats">
        <div className="stat">
          <strong>{participants.count ?? 0}</strong> participants registered
        </div>
        <div className={`stat ${waiting.count ? 'warn' : 'good'}`}>
          <strong>{waiting.count ?? 0}</strong> topics waiting for approval
        </div>
      </div>
      <div className="grid-2">
        {sections.map(([href, Icon, title, detail]) => (
          <Link key={href} href={href} className="card list-item">
            <span className="icon-circle" aria-hidden>
              <Icon size={24} />
            </span>
            <span className="grow">
              <strong>{title}</strong>
              <span className="muted small">{detail}</span>
            </span>
            <ChevronRight className="chev" aria-hidden />
          </Link>
        ))}
      </div>
    </>
  )
}
