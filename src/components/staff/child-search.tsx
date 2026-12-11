'use client'

import { Search } from 'lucide-react'
import { useState } from 'react'

type Item = { id: number; name: string; card: React.ReactNode }

// A search box over the group's child cards: typing keeps only the names that contain it (any case, any order of
// words). Filtering happens on the phone, so it's instant.
export function ChildSearch({ items, label, noMatch }: { items: Item[]; label: string; noMatch: string }) {
  const [query, setQuery] = useState('')
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  const shown = items.filter(({ name }) => words.every((w) => name.toLowerCase().includes(w)))
  return (
    <>
      <label className="child-search">
        <Search size={20} aria-hidden />
        <span className="visually-hidden">{label}</span>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={label}
          autoComplete="off"
          enterKeyHint="search"
        />
      </label>
      {shown.map(({ id, card }) => (
        <div key={id}>{card}</div>
      ))}
      {shown.length === 0 && <p className="muted center">{noMatch}</p>}
    </>
  )
}
