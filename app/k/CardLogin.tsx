'use client'

import { CircleAlert, LoaderCircle } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { cardEmail, parseCardHash } from '@/lib/card'
import { createClient } from '@/lib/supabase/client'

// P1: the QR card opens /k#<code>.<password>. The secret only exists in the browser, never on the server.
export function CardLogin({ checking, invalid }: { checking: string; invalid: string }) {
  const router = useRouter()
  const [failed, setFailed] = useState(false)
  const started = useRef(false)

  useEffect(() => {
    if (started.current) return // dev Strict Mode runs effects twice; the hash is gone the second time
    started.current = true
    const card = parseCardHash(window.location.hash)
    history.replaceState(null, '', '/k') // keep the secret out of the address bar and history
    const login = card
      ? createClient().auth.signInWithPassword({ email: cardEmail(card.code), password: card.password })
      : Promise.resolve({ error: true })
    login.then(({ error }) => (error ? setFailed(true) : router.replace('/home')))
  }, [router])

  return (
    <div className="card stack center" role="status">
      <span className={failed ? 'icon-circle grey' : 'icon-circle'} aria-hidden>
        {failed ? <CircleAlert size={28} /> : <LoaderCircle size={28} className="spin" />}
      </span>
      <p className={failed ? 'error lead' : 'lead'}>{failed ? invalid : checking}</p>
    </div>
  )
}
