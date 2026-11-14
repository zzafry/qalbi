import Link from 'next/link'

const sections = [
  ['/admin/participants', 'Participants', 'Register with consent, print and reprint QR cards'],
  ['/admin/content', 'Content', 'Topic notes and model audio links'],
  ['/admin/rubric', 'Rubric', 'Assessment criteria'],
  ['/admin/reports', 'Reports', 'KPIs, CSV and print'],
  ['/admin/privacy', 'Privacy', 'Delete recordings'],
]

export default function AdminHome() {
  return (
    <>
      <h1>Admin</h1>
      {sections.map(([href, title, detail]) => (
        <Link key={href} href={href} className="card">
          <strong>{title}</strong>
          <span className="muted">{detail}</span>
        </Link>
      ))}
    </>
  )
}
