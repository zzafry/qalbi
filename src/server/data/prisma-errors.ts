import 'server-only'

// P2002: a unique value is taken. P2003: a referenced row (e.g. a group) was deleted meanwhile.
export function isConflict(error: unknown) {
  return (
    typeof error === 'object' && error !== null && 'code' in error && ['P2002', 'P2003'].includes(String(error.code))
  )
}
