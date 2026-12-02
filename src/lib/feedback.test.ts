import { describe, expect, it } from 'vitest'
import { FEEDBACK_QUESTIONS, parseFeedback } from './feedback'

describe('parseFeedback', () => {
  it('reads one face per question', () => {
    expect(parseFeedback((q) => (q === 'feedbackEnjoy' ? '3' : '1'))).toEqual({
      feedbackEnjoy: 3,
      feedbackGames: 1,
      feedbackLearnMore: 1,
    })
  })

  it('needs every question answered with 1, 2 or 3', () => {
    for (const bad of [null, '', '0', '4', 3, 'yes']) {
      expect(parseFeedback((q) => (q === FEEDBACK_QUESTIONS[1] ? bad : '2'))).toBeNull()
    }
  })
})
