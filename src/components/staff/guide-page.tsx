import Link from 'next/link'
import { StaffNav } from '@/components/staff/staff-nav'
import { LanguageButton } from '@/components/ui/language-button'
import type { GuideStep } from '@/lib/guides'
import type { Lang, Strings } from '@/lib/strings'

// A numbered how-to: one boxed step each, with a link to the page it talks about.
export function GuidePage({
  title,
  steps,
  lang,
  t,
  isAdmin,
  back,
}: {
  back: { href: string; label: string }
  title: string
  steps: GuideStep[]
  lang: Lang
  t: Strings
  isAdmin: boolean
}) {
  return (
    <main className="page stack">
      <StaffNav t={t} isAdmin={isAdmin} />
      <Link className="back" href={back.href}>
        ← {back.label}
      </Link>
      <div className="row between">
        <h1>{title}</h1>
        <LanguageButton label={t.switchLanguage} />
      </div>
      <p className="muted">{t.guideLead}</p>
      <ol className="guide-steps stack">
        {steps.map((step, i) => (
          <li key={i} className="activity-block stack-sm">
            <h2 className="activity-block-head">
              <span className="activity-block-num" aria-hidden>
                {i + 1}
              </span>
              {step.title[lang]}
            </h2>
            {step.body.map((line, j) => (
              <p key={j}>{line[lang]}</p>
            ))}
            {step.href && (
              <Link className="guide-link" href={step.href}>
                {t.guideOpen} →
              </Link>
            )}
          </li>
        ))}
      </ol>
    </main>
  )
}
