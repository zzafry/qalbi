'use client'

import { ChevronLeft, ChevronRight, Eye, EyeOff } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { AyahArea } from '@/components/public/ayah-area'

type Card = { front: React.ReactNode; back: React.ReactNode }
type Labels = { showAnswer: string; hideAnswer: string; next: string; previous: string }

// One projected card at a time: the question, then the answer on "Show answer". Nothing is saved. A presentation
// clicker sends PageDown/PageUp (or arrows), so the committee can run it from the back of the room.
export function CardDeck({ cards, labels }: { cards: Card[]; labels: Labels }) {
  const [index, setIndex] = useState(0)
  const [revealed, setRevealed] = useState(false)

  const go = useCallback(
    (step: number) => {
      setIndex((i) => Math.min(cards.length - 1, Math.max(0, i + step)))
      setRevealed(false)
    },
    [cards.length],
  )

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
          <p className="deck-count">
            {index + 1} / {cards.length}
          </p>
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
