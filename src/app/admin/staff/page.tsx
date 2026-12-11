import { StaffNav } from '@/components/staff/staff-nav'
import { ActionForm } from '@/components/ui/action-form'
import { ConfirmButton } from '@/components/ui/confirm-button'
import { SubmitButton } from '@/components/ui/submit-button'
import { getStrings } from '@/lib/i18n'
import { requireAdmin } from '@/server/auth-guard'
import { listStaff } from '@/server/data/staff'
import { addStaff, changeStaffPassword, removeStaff } from '../actions'
import { BackLink } from '@/components/ui/back-link'

export default async function StaffPage() {
  const [me, staff] = await Promise.all([requireAdmin(), listStaff()])
  const { t } = await getStrings()
  return (
    <main className="page stack">
      <StaffNav t={t} isAdmin />
      <BackLink href="/admin" label={t.committee} />
      <h1>{t.staff}</h1>

      <ActionForm action={addStaff} className="card stack-sm">
        <h2>{t.addStaff}</h2>
        <p className="hint">{t.passwordHint}</p>
        <label>
          {t.staffName}
          <input name="name" maxLength={100} autoComplete="off" required />
        </label>
        <label>
          {t.email}
          <input name="email" type="email" maxLength={254} autoComplete="off" required />
        </label>
        <label>
          {t.role}
          <select name="role" defaultValue="teacher">
            <option value="teacher">{t.roleTeacher}</option>
            <option value="admin">{t.roleAdmin}</option>
          </select>
        </label>
        <label>
          {t.newPassword}
          <input name="password" minLength={12} maxLength={128} autoComplete="new-password" required />
        </label>
        <SubmitButton pendingLabel={t.saving}>{t.addStaff}</SubmitButton>
      </ActionForm>

      {staff.map((user) => (
        <div key={user.id} className="card stack-sm">
          <strong>
            {user.name} {user.id === me.id && <span className="muted">({t.you})</span>}
          </strong>
          <span className="muted small">
            {user.email} · {user.role === 'admin' ? t.roleAdmin : t.roleTeacher}
          </span>
          <ActionForm action={changeStaffPassword} className="row">
            <input type="hidden" name="userId" value={user.id} />
            <label className="grow">
              <span className="visually-hidden">{t.newPassword}</span>
              <input
                name="password"
                minLength={12}
                maxLength={128}
                autoComplete="new-password"
                placeholder={t.newPassword}
                required
              />
            </label>
            <SubmitButton className="secondary pill" pendingLabel={t.saving}>
              {t.resetPassword}
            </SubmitButton>
          </ActionForm>
          {user.id !== me.id && (
            <ActionForm action={removeStaff}>
              <input type="hidden" name="userId" value={user.id} />
              <ConfirmButton
                className="danger-outline pill"
                message={t.deleteStaffConfirm}
                confirmLabel={t.delete}
                cancelLabel={t.cancel}
              >
                {t.delete}
              </ConfirmButton>
            </ActionForm>
          )}
        </div>
      ))}
    </main>
  )
}
