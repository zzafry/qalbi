import { AyahArea } from '@/components/public/ayah-area'
import { cleanNotes } from '@/lib/notes'

// Shows formatted topic notes. The HTML is sanitised on the server, so only the editor's formatting survives.
export function Notes({ value, className = '' }: { value: string; className?: string }) {
  return (
    <AyahArea>
      <div className={`rich ${className}`} dangerouslySetInnerHTML={{ __html: cleanNotes(value) }} />
    </AyahArea>
  )
}
