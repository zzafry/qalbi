type Named = { name: string }

// Words that start many Malay names, so the second word is the one people go by ("Muhammad Adib" → "Adib").
const NAME_PREFIXES = new Set([
  'muhammad',
  'muhamad',
  'mohammad',
  'mohamad',
  'mohamed',
  'mohd',
  'muhd',
  'md',
  'ahmad',
  'abdul',
  'abd',
  'nur',
  'nurul',
  'noor',
  'siti',
  'wan',
  'nik',
  'che',
  'syed',
  'sharifah',
  'tengku',
  'tunku',
])
const SHORT = 12

// A facilitator's name as shown next to a group: kept whole when short, otherwise the first word, or the second
// when the first is a common prefix such as Muhammad or Nur.
export function shortName(name: string) {
  const full = name.trim().replace(/\s+/g, ' ')
  if (full.length <= SHORT) return full
  const [first, second] = full.split(' ')
  return second && NAME_PREFIXES.has(first.toLowerCase().replace(/\.$/, '')) ? second : first
}

// "(Ali, Siti)" for a group's facilitators, or '' when it has none. Shown small next to the group name.
export function facilitatorNames(facilitators: Named[]) {
  return facilitators.length ? `(${facilitators.map((f) => shortName(f.name)).join(', ')})` : ''
}

// Plain-text label for places that can't style a small part, such as <option>: "Kumpulan A (Ali, Siti)".
export function groupLabel(group: Named & { facilitators?: Named[] }) {
  const names = facilitatorNames(group.facilitators ?? [])
  return names ? `${group.name} ${names}` : group.name
}
