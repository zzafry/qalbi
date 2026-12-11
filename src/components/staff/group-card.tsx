'use client'

import { Pencil, Trash2, TriangleAlert, Users } from 'lucide-react'
import { useCallback, useState } from 'react'
import { removeGroup, saveGroup } from '@/app/admin/actions'
import { ActionForm } from '@/components/ui/action-form'
import { ConfirmButton } from '@/components/ui/confirm-button'
import { SubmitButton } from '@/components/ui/submit-button'
import { shortName } from '@/lib/groups'
import type { Strings } from '@/lib/strings'

type Staff = { id: string; name: string }
type Group = { id: number; name: string; facilitators: Staff[]; _count: { children: number } }

// One group on the committee's Groups page. Reads calmly (name, children, facilitator chips); the pencil opens a
// single form for the name and facilitators, saved together.
export function GroupCard({ group, staff, t }: { group: Group; staff: Staff[]; t: Strings }) {
  const [editing, setEditing] = useState(false)
  const close = useCallback(() => setEditing(false), [])

  if (editing) {
    return (
      <ActionForm action={saveGroup} onSuccess={close} className="card group-card stack-sm">
        <input type="hidden" name="id" value={group.id} />
        <label>
          {t.groupName}
          <input name="name" defaultValue={group.name} maxLength={40} required autoFocus />
        </label>
        <fieldset className="chip-picker">
          <legend>{t.facilitators}</legend>
          {staff.length === 0 && <p className="muted small">{t.noStaff}</p>}
          {staff.map((user) => (
            <label key={user.id} className="chip-option">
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
        <div className="row group-card-actions">
          <button type="button" className="secondary pill" onClick={close}>
            {t.cancel}
          </button>
          <SubmitButton className="pill" pendingLabel={t.saving}>
            {t.save}
          </SubmitButton>
        </div>
      </ActionForm>
    )
  }

  return (
    <article className="card group-card">
      <div className="group-card-head">
        <h2>{group.name}</h2>
        <div className="row group-card-tools">
          <button
            type="button"
            className="secondary pill icon-only"
            aria-label={`${t.edit}: ${group.name}`}
            onClick={() => setEditing(true)}
          >
            <Pencil size={18} aria-hidden />
          </button>
          <ActionForm action={removeGroup}>
            <input type="hidden" name="id" value={group.id} />
            <ConfirmButton
              className="danger-outline pill icon-only"
              aria-label={`${t.delete}: ${group.name}`}
              message={t.deleteGroupConfirm}
              confirmLabel={t.delete}
              cancelLabel={t.cancel}
            >
              <Trash2 size={18} aria-hidden />
            </ConfirmButton>
          </ActionForm>
        </div>
      </div>
      <span className="muted small group-card-count">
        <Users size={16} aria-hidden /> {group._count.children} {t.childCount}
      </span>
      {group.facilitators.length > 0 ? (
        <ul className="fasi-chips" aria-label={t.facilitators}>
          {group.facilitators.map((f) => (
            <li key={f.id} title={f.name}>
              {shortName(f.name)}
            </li>
          ))}
        </ul>
      ) : (
        <span className="badge gold">
          <TriangleAlert size={14} aria-hidden /> {t.noFacilitator}
        </span>
      )}
    </article>
  )
}
