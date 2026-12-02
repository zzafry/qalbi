export type Role = 'teacher' | 'admin'

// An admin can do everything a teacher can.
export function hasRole(role: string | null | undefined, needed: Role) {
  return role === 'admin' || role === needed
}
