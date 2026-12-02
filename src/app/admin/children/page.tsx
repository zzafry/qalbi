import { StaffNav } from '@/components/staff/staff-nav'
import { ActionForm } from '@/components/ui/action-form'
import { SubmitButton } from '@/components/ui/submit-button'
import { TARGET_CHILDREN } from '@/config/site'
import { klDate } from '@/lib/dates'
import { getStrings } from '@/lib/i18n'
import type { Strings } from '@/lib/strings'
import { listChildren } from '@/server/data/children'
import { listGroups } from '@/server/data/groups'
import { addChild, moveChild } from '../actions'

type Group = { id: number; name: string }

function GroupSelect({ groups, value, t }: { groups: Group[]; value?: number | null; t: Strings }) {
  return (
    <select name="groupId" defaultValue={value ?? ''}>
      <option value="">{t.noGroup}</option>
      {groups.map((group) => (
        <option key={group.id} value={group.id}>
          {group.name}
        </option>
      ))}
    </select>
  )
}

export default async function ChildrenPage() {
  const [children, groups] = await Promise.all([listChildren(), listGroups()])
  const { t } = await getStrings()
  const today = klDate()
  return (
    <main className="page stack">
      <StaffNav t={t} isAdmin />
      <div className="row between">
        <h1>{t.children}</h1>
        <span className="badge">
          {children.length} / {TARGET_CHILDREN} {t.registered}
        </span>
      </div>

      <ActionForm action={addChild} className="card stack-sm">
        <h2>{t.addChild}</h2>
        <p className="hint">{t.consentHint}</p>
        <label>
          {t.childName}
          <input name="name" maxLength={100} autoComplete="off" required />
        </label>
        <label>
          {t.guardianName}
          <input name="guardianName" maxLength={100} autoComplete="off" required />
        </label>
        <label>
          {t.consentDate}
          <input name="consentDate" type="date" max={today} defaultValue={today} required />
        </label>
        <label>
          {t.group}
          <GroupSelect groups={groups} t={t} />
        </label>
        <SubmitButton pendingLabel={t.saving}>{t.addChild}</SubmitButton>
      </ActionForm>

      {children.length === 0 && <p className="muted">{t.noChildren}</p>}
      {children.map((child) => (
        <ActionForm key={child.id} action={moveChild} className="card stack-sm">
          <input type="hidden" name="id" value={child.id} />
          <strong>{child.name}</strong>
          <span className="muted small">
            {t.guardianName}: {child.guardianName} · {t.consentDate}: {klDate(child.consentAt)}
          </span>
          <div className="row">
            <label className="grow">
              <span className="visually-hidden">{t.group}</span>
              <GroupSelect groups={groups} value={child.groupId} t={t} />
            </label>
            <SubmitButton className="secondary pill" pendingLabel={t.saving}>
              {t.save}
            </SubmitButton>
          </div>
        </ActionForm>
      ))}
    </main>
  )
}
