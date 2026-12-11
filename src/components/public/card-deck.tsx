'use client'

import { Check, ChevronLeft, ChevronRight, Eye, EyeOff, X } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { AyahArea } from '@/components/public/ayah-area'

// `choices`: tap-to-answer options under the question; picking one marks it right or wrong and shows the answer.
type Choice = { label: string; correct: boolean; tone?: string }
type Card = { front: React.ReactNode; back: React.ReactNode; choices?: Choice[] }
type Labels = {
  showAnswer: string
  hideAnswer: string
  next: string
  previous: string
  chooseAnswer?: string
  answerRight?: string
  answerWrong?: string
}
// When given, the cards are numbered sets and the top-right corner lets you jump straight to any set.
type SetLabels = { set: string; choose: string }

// One projected card at a time: the question, then the answer on "Show answer". Nothing is saved. A presentation
// clicker sends PageDown/PageUp (or arrows), so the committee can run it from the back of the room.
// `shuffle`: show the cards in a new random order on every visit (done after load so server and browser agree).
export function CardDeck({
  cards: inOrder,
  labels,
  sets,
  shuffle = false,
}: {
  cards: Card[]
  labels: Labels
  sets?: SetLabels
  shuffle?: boolean
}) {
  const [order, setOrder] = useState<number[] | null>(null)
  useEffect(() => {
    if (!shuffle) return
    const o = inOrder.map((_, i) => i)
    for (let i = o.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[o[i], o[j]] = [o[j], o[i]]
    }
    const frame = requestAnimationFrame(() => setOrder(o))
    return () => cancelAnimationFrame(frame)
  }, [shuffle, inOrder])
  const cards = order ? order.map((i) => inOrder[i]) : inOrder
  const [index, setIndex] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const [picked, setPicked] = useState<number | null>(null)

  const go = useCallback(
    (step: number) => {
      setIndex((i) => Math.min(cards.length - 1, Math.max(0, i + step)))
      setRevealed(false)
      setPicked(null)
    },
    [cards.length],
  )

  function jump(to: number) {
    setIndex(to)
    setRevealed(false)
    setPicked(null)
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.target instanceof HTMLElement && e.target.closest('button, a, input, select, textarea')) return
      if (['ArrowRight', 'PageDown'].includes(e.key)) go(1)
      else if (['ArrowLeft', 'PageUp'].includes(e.key)) go(-1)
      else if (e.key === ' ' || e.key === 'Enter') setRevealed((r) => !r)
      else return
      e.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [go])

  const card = cards[index]
  return (
    <section className="deck stack" aria-roledescription="carousel">
      <AyahArea>
        <div className="deck-card stack" aria-live="polite">
          {sets ? (
            <div className="deck-sets">
              <select aria-label={sets.choose} value={index} onChange={(e) => jump(Number(e.target.value))}>
                {cards.map((_, i) => (
                  <option key={i} value={i}>
                    {sets.set} {i + 1} / {cards.length}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <p className="deck-count">
              {index + 1} / {cards.length}
            </p>
          )}
          {card.front}
          {card.choices && (
            <div
              className={card.choices.some((c) => c.tone) ? 'deck-choices toned' : 'deck-choices'}
              role="group"
              aria-label={labels.chooseAnswer}
            >
              {card.choices.map((choice, i) => {
                const state =
                  picked === null ? undefined : choice.correct ? 'right' : i === picked ? 'wrong' : undefined
                return (
                  <button
                    key={choice.label}
                    type="button"
                    data-state={state}
                    data-tone={choice.tone}
                    disabled={picked !== null}
                    onClick={() => {
                      setPicked(i)
                      setRevealed(true)
                    }}
                  >
                    {state === 'right' && <Check aria-hidden />}
                    {state === 'wrong' && <X aria-hidden />}
                    {/* Coloured boxes are plain colour (for real-life play); the name stays for screen readers. */}
                    {choice.tone ? <span className="visually-hidden">{choice.label}</span> : choice.label}
                  </button>
                )
              })}
            </div>
          )}
          {picked !== null && card.choices && (
            <p className={card.choices[picked].correct ? 'deck-verdict right' : 'deck-verdict wrong'} role="status">
              {card.choices[picked].correct ? labels.answerRight : labels.answerWrong}
            </p>
          )}
          {revealed && <div className="deck-answer stack-sm">{card.back}</div>}
        </div>
      </AyahArea>
      <div className="deck-controls">
        <button type="button" className="button secondary" onClick={() => go(-1)} disabled={index === 0}>
          <ChevronLeft aria-hidden /> {labels.previous}
        </button>
        <button type="button" className="button" onClick={() => setRevealed((r) => !r)} aria-pressed={revealed}>
          {revealed ? <EyeOff aria-hidden /> : <Eye aria-hidden />} {revealed ? labels.hideAnswer : labels.showAnswer}
        </button>
        <button type="button" className="button secondary" onClick={() => go(1)} disabled={index === cards.length - 1}>
          {labels.next} <ChevronRight aria-hidden />
        </button>
      </div>
    </section>
  )
}
