import type { Metadata } from 'next'
import Link from 'next/link'
import { PassportCard } from '@/components/passport/passport-card'
import { AppBar } from '@/components/public/app-bar'
import { getStrings } from '@/lib/i18n'
import { getPassportByToken } from '@/server/data/passports'

// Never indexed; next.config.ts also sends X-Robots-Tag and Referrer-Policy: no-referrer for /p/*.
export const metadata: Metadata = { robots: { index: false, follow: false } }

// SPEC U5: the parent's read-only copy of one passport. A wrong and a replaced link look exactly the same.
export default async function PassportPage({ params }: PageProps<'/p/[token]'>) {
  const [passport, { t }] = await Promise.all([params.then(({ token }) => getPassportByToken(token)), getStrings()])
  return (
    <>
      <AppBar />
      <main className="page stack">
        {passport ? <PassportCard passport={passport} t={t} /> : <p className="lead">{t.passportNotFound}</p>}
        <section className="stack-sm no-print">
          <h2>{t.practiseAtHome}</h2>
          <div className="row">
            <Link className="button" href="/learn">
              {t.learn}
            </Link>
            <Link className="button secondary" href="/listen">
              {t.listen}
            </Link>
          </div>
        </section>
      </main>
    </>
  )
}
