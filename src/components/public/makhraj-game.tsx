'use client'

import { Check, ChevronLeft, ChevronRight, X } from 'lucide-react'
import Image from 'next/image'
import { useState } from 'react'
import { type MakhrajPlace, type MakhrajSet, placesOf } from '@/lib/activities/makhraj'

type Place = { key: MakhrajPlace; name: string; meaning: string; src: string; width: number; height: number }
type Labels = {
  set: string
  chooseSet: string
  pickLetter: string
  pickPlace: string
  right: string
  wrong: string
  nextLetter: string
  otherLetter: string
  setDone: string
}

// Mystery Makhraj: after touching a letter card in the room, the child taps that letter (the tiles give no hint),
// then taps where it comes from. Either place counts for a letter the file puts in two (e.g. ن), and every right place
// lights up. Done letters get a tick; nothing is saved.
export function MakhrajGame({ sets, places, labels }: { sets: MakhrajSet[]; places: Place[]; labels: Labels }) {
  const [setIndex, setSetIndex] = useState(0)
  const [done, setDone] = useState<Set<number>>(new Set())
  const [letter, setLetter] = useState<number | null>(null)
  const [picked, setPicked] = useState<MakhrajPlace | null>(null)

  const set = sets[setIndex]
  const right = letter === null ? [] : placesOf(set, set.letters[letter])

  function changeSet(i: number) {
    setSetIndex(i)
    setDone(new Set())
    setLetter(null)
    setPicked(null)
  }
  function pick(place: MakhrajPlace) {
    setPicked(place)
    setDone((d) => new Set(d).add(letter!))
  }
  function backToLetters() {
    setLetter(null)
    setPicked(null)
  }

  return (
    <section className="deck stack">
      <div className="deck-card stack">
        <div className="deck-sets">
          <select aria-label={labels.chooseSet} value={setIndex} onChange={(e) => changeSet(Number(e.target.value))}>
            {sets.map((_, i) => (
              <option key={i} value={i}>
                {labels.set} {i + 1} / {sets.length}
              </option>
            ))}
          </select>
        </div>

        {letter === null ? (
          <>
            <p className="lead center">{done.size === set.letters.length ? labels.setDone : labels.pickLetter}</p>
            <ul className="letter-grid" dir="rtl" lang="ar">
              {set.letters.map((l, i) => (
                <li key={i}>
                  <button
                    type="button"
                    className="letter-tile"
                    data-done={done.has(i) || undefined}
                    onClick={() => setLetter(i)}
                  >
                    {l}
                    {done.has(i) && <Check className="letter-tick" aria-hidden />}
                  </button>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <>
            <p className="makhraj-letter" dir="rtl" lang="ar">
              {set.letters[letter]}
            </p>
            <p className="lead center">{labels.pickPlace}</p>
            <ul className="makhraj-choices">
              {places.map((p) => {
                const state =
                  picked === null ? undefined : right.includes(p.key) ? 'right' : p.key === picked ? 'wrong' : undefined
                return (
                  <li key={p.key}>
                    <button type="button" data-state={state} disabled={picked !== null} onClick={() => pick(p.key)}>
                      <Image src={p.src} alt="" width={p.width} height={p.height} />
                      <strong>
                        {state === 'right' && <Check aria-hidden />}
                        {state === 'wrong' && <X aria-hidden />}
                        {p.name}
                      </strong>
                      <span className="small">{p.meaning}</span>
                    </button>
                  </li>
                )
              })}
            </ul>
            {picked !== null && (
              <p className={right.includes(picked) ? 'deck-verdict right' : 'deck-verdict wrong'} role="status">
                {right.includes(picked) ? labels.right : labels.wrong}
              </p>
            )}
            {picked === null ? (
              <button type="button" className="button secondary" onClick={backToLetters}>
                <ChevronLeft aria-hidden /> {labels.otherLetter}
              </button>
            ) : (
              <button type="button" className="button deck-next" onClick={backToLetters}>
                {labels.nextLetter} <ChevronRight aria-hidden />
              </button>
            )}
          </>
        )}
      </div>
    </section>
  )
}
