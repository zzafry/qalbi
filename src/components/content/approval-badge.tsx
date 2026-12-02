import { Check, Clock, PenLine } from 'lucide-react'
import type { Strings } from '@/lib/strings'

export type ContentStatus = 'approved' | 'pending' | 'empty'

// Icon + word, so colour isn't the only signal.
export function ApprovalBadge({ status, t }: { status: ContentStatus; t: Strings }) {
  if (status === 'approved')
    return (
      <span className="badge">
        <Check size={14} aria-hidden /> {t.statusApproved}
      </span>
    )
  if (status === 'pending')
    return (
      <span className="badge gold">
        <Clock size={14} aria-hidden /> {t.statusPending}
      </span>
    )
  return (
    <span className="badge grey">
      <PenLine size={14} aria-hidden /> {t.statusEmpty}
    </span>
  )
}
