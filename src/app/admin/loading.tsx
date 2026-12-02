import { LoaderCircle } from 'lucide-react'

// Shows at once while the session and data load, so moving between staff pages feels instant.
export default function Loading() {
  return (
    <main className="page center" aria-busy>
      <LoaderCircle size={40} className="spin" aria-hidden />
    </main>
  )
}
