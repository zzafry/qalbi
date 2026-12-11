import type { Text } from './types'

/**
 * Three answer options for card number `seed`: the right answer and two others from `pool`. Fixed per card (no
 * randomness), so the server and the browser agree and every projector shows the same options; the right answer's
 * place and the two others still change from card to card.
 */
export function threeChoices(answer: Text, pool: Text[], seed: number): { label: Text; correct: boolean }[] {
  const others = pool.filter((p) => p.ms !== answer.ms)
  const start = (seed * 2) % others.length
  const wrong = [others[start], others[(start + 1) % others.length]].map((label) => ({ label, correct: false }))
  const at = seed % 3
  return [...wrong.slice(0, at), { label: answer, correct: true }, ...wrong.slice(at)]
}
