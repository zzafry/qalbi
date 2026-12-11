'use client'

import { ChevronLeft, ChevronRight, Eye, EyeOff } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { AyahArea } from '@/components/public/ayah-area'

type Card = { front: React.ReactNode; back: React.ReactNode }
type Labels = { showAnswer: string; hideAnswer: string; next: string; previous: string }
// When given, the cards are numbered sets and the top-right corner lets you jump straight to any set.
type SetLabels = { set: string; choose: string }

// One projected card at a time: the question, then the answer on "Show answer". Nothing is saved. A presentation
// clicker sends PageDown/PageUp (or arrows), so the committee can run it from the back of the room.
export function CardDeck({ cards, labels, sets }: { cards: Card[]; labels: Labels; sets?: SetLabels }) {
  const [index, setIndex] = useState(0)
  const [revealed, setRevealed] = useState(false)

  const go = useCallback(
    (step: number) => {
      setIndex((i) => Math.min(cards.length - 1, Math.max(0, i + step)))
      setRevealed(false)
    },
    [cards.length],
  )

  function jump(to: number) {
    setIndex(to)
    setRevealed(false)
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
