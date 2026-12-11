/**
 * One round of `total` cards in a random order: every card once. `notFirst` (the card just shown) never opens the
 * new round, so the same question doesn't come twice in a row across rounds. `random` is Math.random in the app.
 */
export function newRound(total: number, notFirst: number | null = null, random: () => number = Math.random): number[] {
  const order = Array.from({ length: total }, (_, i) => i)
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[order[i], order[j]] = [order[j], order[i]]
  }
  if (total > 1 && order[0] === notFirst) [order[0], order[1]] = [order[1], order[0]]
  return order
}
