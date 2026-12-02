// A pre/post assessment stores a snapshot of each criterion with its score, so later checklist edits don't change it.
export type Criterion = { id: number; nameMs: string; nameEn: string; maxScore: number }
export type ScoredCriterion = Criterion & { score: number }

// Every criterion needs a whole score from 1 to its maxScore. Returns null if any is missing or out of range.
export function scoreCriteria(criteria: Criterion[], scoreFor: (id: number) => unknown): ScoredCriterion[] | null {
  const scored: ScoredCriterion[] = []
  for (const { id, nameMs, nameEn, maxScore } of criteria) {
    const raw = scoreFor(id)
    const score = typeof raw === 'string' && /^\d+$/.test(raw) ? Number(raw) : NaN
    if (!(score >= 1 && score <= maxScore)) return null
    scored.push({ id, nameMs, nameEn, maxScore, score })
  }
  return scored.length > 0 ? scored : null
}

// Reads a saved snapshot back, skipping anything malformed (the column is JSON).
export function parseScores(json: unknown): ScoredCriterion[] {
  if (!Array.isArray(json)) return []
  return json.filter(
    (s): s is ScoredCriterion =>
      typeof s === 'object' &&
      s !== null &&
      typeof s.id === 'number' &&
      typeof s.nameMs === 'string' &&
      typeof s.nameEn === 'string' &&
      typeof s.maxScore === 'number' &&
      typeof s.score === 'number',
  )
}

export function totalScore(scores: ScoredCriterion[]) {
  return {
    score: scores.reduce((sum, s) => sum + s.score, 0),
    max: scores.reduce((sum, s) => sum + s.maxScore, 0),
  }
}
