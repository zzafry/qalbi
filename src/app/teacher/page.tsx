import { BookOpen, Users } from 'lucide-react'
import Link from 'next/link'
import { AccountCard } from '@/components/staff/account-card'
import { StaffNav } from '@/components/staff/staff-nav'
import { LanguageButton } from '@/components/ui/language-button'
import { getStrings } from '@/lib/i18n'
import { requireTeacher } from '@/server/auth-guard'
import { listGroupsForTeacher } from '@/server/data/facilitation'
import { BackLink } from '@/components/ui/back-link'

type GroupLink = { id: number; name: string; _count: { children: number } }

function GroupList({ groups, label }: { groups: GroupLink[]; label: string }) {
  return (
    <ul className="stack-sm" style={{ listStyle: 'none', padding: 0 }}>
      {groups.map((group) => (
        <li key={group.id}>
          <Link className="card list-item" href={`/teacher/group/${group.id}`}>
            <Users aria-hidden />
            <span className="grow">
              <strong>{group.name}</strong>
              <span className="muted small">
                {group._count.children} {label}
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}

export default async function TeacherHome() {
  const [user, { mine, others, ungrouped }] = await Promise.all([requireTeacher(), listGroupsForTeacher()])
  const { t } = await getStrings()
  return (
    <main className="page stack">
      <StaffNav t={t} isAdmin={user.role === 'admin'} />
      <BackLink href="/" label={t.home} />
      <div className="row between">
        <h1>{t.myGroups}</h1>
        <LanguageButton label={t.switchLanguage} />
      </div>
      <Link className="card list-item" href="/teacher/guide">
        <BookOpen aria-hidden />
        <strong className="grow">{t.teacherGuide}</strong>
      </Link>
      {mine.length === 0 && <p className="muted">{t.noMyGroups}</p>}
      <GroupList groups={mine} label={t.childCount} />

      {others.length > 0 && (
        <>
          <h2>{t.otherGroups}</h2>
          <GroupList groups={others} label={t.childCount} />
        </>
      )}
      {ungrouped > 0 && (
        <Link className="card list-item" href="/teacher/group/none">
          <Users aria-hidden />
          <span className="grow">
            <strong>{t.childrenNoGroup}</strong>
            <span className="muted small">
              {ungrouped} {t.childCount}
            </span>
          </span>
        </Link>
      )}

      <AccountCard user={user} t={t} />
    </main>
  )
}
