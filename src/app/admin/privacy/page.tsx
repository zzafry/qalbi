import { StaffNav } from '@/components/staff/staff-nav'
import { ActionForm } from '@/components/ui/action-form'
import { ConfirmButton } from '@/components/ui/confirm-button'
import { SubmitButton } from '@/components/ui/submit-button'
import { klDate } from '@/lib/dates'
import { getStrings } from '@/lib/i18n'
import { canBulkDelete } from '@/lib/retention'
import { getPrivacyStatus } from '@/server/data/privacy'
import { removeAllChildren, saveRetentionDate } from '../actions'
import { BackLink } from '@/components/ui/back-link'

// SPEC A6: the bulk delete on the retention date (Open Question 4). Deleting one child is on the Children page.
export default async function PrivacyPage() {
  const [{ retentionDate, children }, { t }] = await Promise.all([getPrivacyStatus(), getStrings()])
  const open = canBulkDelete(retentionDate, klDate())
  return (
    <main className="page stack">
      <StaffNav t={t} isAdmin />
      <BackLink href="/admin" label={t.committee} />
      <h1>{t.privacy}</h1>
      <p className="lead">
        <strong>{children}</strong> {t.childrenStored}
      </p>

      <ActionForm action={saveRetentionDate} className="card stack-sm">
        <h2>{t.retentionDate}</h2>
        <p className="hint">{t.retentionHint}</p>
        {!retentionDate && <p className="muted">{t.retentionNotSet}</p>}
        <label>
          {t.retentionDate}
          <input name="retentionDate" type="date" defaultValue={retentionDate ?? ''} />
        </label>
        <SubmitButton className="secondary" pendingLabel={t.saving}>
          {t.save}
        </SubmitButton>
      </ActionForm>

      <section className="card stack-sm">
        <h2>{t.deleteAllChildren}</h2>
        {open ? (
          <ActionForm action={removeAllChildren}>
            <ConfirmButton
              className="danger"
              message={t.deleteAllConfirm}
              confirmLabel={t.deleteAllChildren}
              cancelLabel={t.cancel}
            >
              {t.deleteAllChildren}
            </ConfirmButton>
          </ActionForm>
        ) : (
          <p className="muted">{t.deleteAllLocked}</p>
        )}
      </section>
    </main>
  )
}
