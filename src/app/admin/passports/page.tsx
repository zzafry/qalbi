import QRCode from 'qrcode'
import { PassportCard } from '@/components/passport/passport-card'
import { StaffNav } from '@/components/staff/staff-nav'
import { PrintButton } from '@/components/ui/print-button'
import { getStrings } from '@/lib/i18n'
import { idSchema } from '@/lib/validation/children'
import { groupLabel } from '@/lib/groups'
import { listGroups } from '@/server/data/groups'
import { listPassportsForPrint } from '@/server/data/passports'
import { siteUrl } from '@/server/site-url'
import { BackLink } from '@/components/ui/back-link'

// SPEC A3: print every passport, one group's, or one child's (?group=<id> or ?child=<id>), one per A5 page.
export default async function PassportsPage({ searchParams }: PageProps<'/admin/passports'>) {
  const query = await searchParams
  const childId = idSchema.safeParse(query.child).data
  const groupId = idSchema.safeParse(query.group).data
  const [passports, groups, base, { t }] = await Promise.all([
    listPassportsForPrint({ childId, groupId }),
    listGroups(),
    siteUrl(),
    getStrings(),
  ])
  const qrCodes = await Promise.all(
    passports.map(({ token }) => QRCode.toString(`${base}/p/${token}`, { type: 'svg', margin: 1 })),
  )
  return (
    <main className="page stack">
      <div className="no-print stack">
        <StaffNav t={t} isAdmin />
        <BackLink href="/admin" label={t.committee} />
        <h1>{t.passports}</h1>
        <form className="row">
          <label className="grow">
            {t.group}
            <select name="group" defaultValue={groupId ?? ''}>
              <option value="">{t.allGroups}</option>
              {groups.map((group) => (
                <option key={group.id} value={group.id}>
                  {groupLabel(group)}
                </option>
              ))}
            </select>
          </label>
          <button className="secondary pill">{t.show}</button>
        </form>
        <p className="hint">{t.printHint}</p>
        <PrintButton label={`${t.printAll} (${passports.length})`} />
      </div>
      {passports.length === 0 && <p className="muted">{t.noPassports}</p>}
      {passports.map(({ id, passport }, i) => (
        <PassportCard key={id} passport={passport} qrSvg={qrCodes[i]} t={t} />
      ))}
    </main>
  )
}
