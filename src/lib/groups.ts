type Named = { name: string }

// "(Ali, Siti)" for a group's facilitators, or '' when it has none. Shown small next to the group name.
export function facilitatorNames(facilitators: Named[]) {
  return facilitators.length ? `(${facilitators.map((f) => f.name).join(', ')})` : ''
}

// Plain-text label for places that can't style a small part, such as <option>: "Kumpulan A (Ali, Siti)".
export function groupLabel(group: Named & { facilitators?: Named[] }) {
  const names = facilitatorNames(group.facilitators ?? [])
  return names ? `${group.name} ${names}` : group.name
}
