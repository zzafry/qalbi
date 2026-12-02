import { AdminNav } from '@/components/admin/admin-nav'
import { ActionForm } from '@/components/ui/action-form'
import { ConfirmButton } from '@/components/ui/confirm-button'
import { SubmitButton } from '@/components/ui/submit-button'
import { getStrings } from '@/lib/i18n'
import { listGroups } from '@/server/data/groups'
import { addGroup, editGroup, removeGroup } from '../actions'

export default async function GroupsPage() {
  const groups = await listGroups()
  const { t } = await getStrings()
  return (
    <main className="page stack">
      <AdminNav t={t} />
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
              <ConfirmButton message={t.deleteGroupConfirm} confirmLabel={t.delete} cancelLabel={t.cancel}>
                {t.delete}
              </ConfirmButton>
            </ActionForm>
          </div>
        </div>
      ))}
    </main>
  )
}
