import 'server-only'

// Someone else changed the data meanwhile. P2002: a unique value is taken. P2003: a referenced row was deleted.
// P2025: the row to update was deleted.
export function isConflict(error: unknown) {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    ['P2002', 'P2003', 'P2025'].includes(String(error.code))
  )
}
