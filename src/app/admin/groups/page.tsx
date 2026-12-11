import { StaffNav } from '@/components/staff/staff-nav'
import { ActionForm } from '@/components/ui/action-form'
import { ConfirmButton } from '@/components/ui/confirm-button'
import { SubmitButton } from '@/components/ui/submit-button'
import { getStrings } from '@/lib/i18n'
import { facilitatorNames } from '@/lib/groups'
import { listGroups } from '@/server/data/groups'
import { listStaff } from '@/server/data/staff'
import { addGroup, assignFacilitators, editGroup, removeGroup } from '../actions'

export default async function GroupsPage() {
  const [groups, staff] = await Promise.all([listGroups(), listStaff()])
  const { t } = await getStrings()
  return (
    <main className="page stack">
      <StaffNav t={t} isAdmin />
      <h1>{t.groups}</h1>

      <ActionForm action={addGroup} className="card stack-sm">
        <label>
          {t.groupName}
          <input name="name" maxLength={40} required />
        </label>
        <SubmitButton pendingLabel={t.saving}>{t.addGroup}</SubmitButton>
      </ActionForm>

      {groups.length === 0 && <p className="muted">{t.noGroups}</p>}
      {groups.map((group) => (
        <div key={group.id} className="card stack-sm">
          <ActionForm action={editGroup} className="row">
            <input type="hidden" name="id" value={group.id} />
            <label className="grow">
              <span className="visually-hidden">{t.groupName}</span>
              <input name="name" defaultValue={group.name} maxLength={40} required />
            </label>
            {group.facilitators.length > 0 && (
              <span className="muted small">{facilitatorNames(group.facilitators)}</span>
            )}
            <SubmitButton className="secondary pill" pendingLabel={t.saving}>
              {t.save}
            </SubmitButton>
          </ActionForm>
          <ActionForm action={assignFacilitators} className="stack-sm">
            <input type="hidden" name="id" value={group.id} />
            <fieldset className="choices inline">
              <legend>{t.facilitators}</legend>
              {staff.length === 0 && <p className="muted small">{t.noStaff}</p>}
              {staff.map((user) => (
                <label key={user.id} className="choice">
                  <input
                    type="checkbox"
                    name="userId"
                    value={user.id}
                    defaultChecked={group.facilitators.some((f) => f.id === user.id)}
                  />
                  {user.name}
                </label>
              ))}
            </fieldset>
            <SubmitButton className="secondary pill" pendingLabel={t.saving}>
              {t.save}
            </SubmitButton>
          </ActionForm>
          <div className="row between">
            <span className="muted">
              {group._count.children} {t.childCount}
            </span>
            <ActionForm action={removeGroup}>
              <input type="hidden" name="id" value={group.id} />
              <ConfirmButton
                className="danger-outline pill"
                message={t.deleteGroupConfirm}
                confirmLabel={t.delete}
                cancelLabel={t.cancel}
              >
                {t.delete}
              </ConfirmButton>
            </ActionForm>
          </div>
        </div>
      ))}
    </main>
  )
}
