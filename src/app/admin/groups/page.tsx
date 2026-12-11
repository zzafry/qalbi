import { StaffNav } from '@/components/staff/staff-nav'
import { GroupCard } from '@/components/staff/group-card'
import { ActionForm } from '@/components/ui/action-form'
import { SubmitButton } from '@/components/ui/submit-button'
import { getStrings } from '@/lib/i18n'
import { listGroups } from '@/server/data/groups'
import { listStaff } from '@/server/data/staff'
import { addGroup } from '../actions'
import { BackLink } from '@/components/ui/back-link'

export default async function GroupsPage() {
  const [groups, staff] = await Promise.all([listGroups(), listStaff()])
  const { t } = await getStrings()
  // Only id and name go to the browser, not staff emails.
  const people = staff.map(({ id, name }) => ({ id, name }))
  return (
    <main className="page stack">
      <StaffNav t={t} isAdmin />
      <BackLink href="/admin" label={t.committee} />
      <h1>{t.groups}</h1>

      <ActionForm action={addGroup} className="card add-group">
        <label className="grow">
          <span className="visually-hidden">{t.groupName}</span>
          <input name="name" maxLength={40} placeholder={t.groupName} required />
        </label>
        <SubmitButton className="pill" pendingLabel={t.saving}>
          {t.addGroup}
        </SubmitButton>
      </ActionForm>

      {groups.length === 0 && <p className="muted">{t.noGroups}</p>}
      <div className="group-grid">
        {groups.map((group) => (
          <GroupCard key={group.id} group={group} staff={people} t={t} />
        ))}
      </div>
    </main>
  )
}
