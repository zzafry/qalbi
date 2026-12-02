import type { Strings } from './strings'

// The child's smiley-face feedback (SPEC T6), answered on the facilitator's phone.
// TODO(content): draft questions until the committee confirms the feedback form (SPEC Open Question 10).
export const FEEDBACK_QUESTIONS = [
  'feedbackEnjoy',
  'feedbackGames',
  'feedbackLearnMore',
] as const satisfies readonly (keyof Strings)[]

export type FeedbackAnswers = Record<(typeof FEEDBACK_QUESTIONS)[number], 1 | 2 | 3>

// 1 = no, 2 = okay, 3 = yes. Returns null unless every question has one of those.
export function parseFeedback(answerFor: (question: string) => unknown): FeedbackAnswers | null {
  const answers: Partial<FeedbackAnswers> = {}
  for (const question of FEEDBACK_QUESTIONS) {
    const raw = answerFor(question)
    if (raw !== '1' && raw !== '2' && raw !== '3') return null
    answers[question] = Number(raw) as 1 | 2 | 3
  }
  return answers as FeedbackAnswers
}
