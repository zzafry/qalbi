'use client'

import { CircleCheck, Send } from 'lucide-react'
import { useState } from 'react'
import { Recorder } from '@/components/Recorder'
import type { Strings } from '@/lib/strings'
import { createClient } from '@/lib/supabase/client'

const EXT: Record<string, string> = { 'audio/webm': 'webm', 'audio/mp4': 'm4a', 'audio/ogg': 'ogg', 'audio/mpeg': 'mp3', 'audio/wav': 'wav', 'audio/x-m4a': 'm4a', 'audio/aac': 'aac' }

// P6: pick topic → record → listen back → send. Uploads straight to the private bucket (RLS checks the folder).
export function SubmitForm({ userId, topics, t }: { userId: string; topics: { id: number; title: string }[]; t: Strings }) {
  const [topicId, setTopicId] = useState(topics[0]?.id)
  const [audio, setAudio] = useState<Blob | null>(null)
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  const [round, setRound] = useState(0) // remounts the recorder for "send another"

  async function send() {
    if (!audio || !topicId) return
    setStatus('sending')
    const type = audio.type.split(';')[0] || 'audio/webm'
    const path = `${userId}/${crypto.randomUUID()}.${EXT[type] ?? 'audio'}`
    const supabase = createClient()
    const upload = await supabase.storage.from('recordings').upload(path, audio, { contentType: type })
    if (upload.error) return setStatus('error')
    const { error } = await supabase.from('submissions').insert({ topic_id: topicId, audio_path: path })
    if (error) return setStatus('error') // shortcut: the orphaned file stays until the admin purge (participants can't delete)
    setStatus('sent')
  }

  if (status === 'sent') {
    return (
      <div className="card soft stack center" role="status">
        <CircleCheck size={64} className="success" aria-hidden />
        <p className="success lead">{t.sent}</p>
        <button onClick={() => (setAudio(null), setStatus('idle'), setRound((r) => r + 1))}>{t.sendAnother}</button>
      </div>
    )
  }

  return (
    <div className="stack">
      <label>
        {t.chooseTopic}
        <select value={topicId} onChange={(e) => setTopicId(Number(e.target.value))}>
          {topics.map((topic) => (
            <option key={topic.id} value={topic.id}>
              {topic.title}
            </option>
          ))}
        </select>
      </label>
      <Recorder key={round} t={t} onChange={setAudio} />
      {status === 'error' && (
        <p className="error" role="alert">
          {t.sendFailed}
        </p>
      )}
      {audio && (
        <button className="big" onClick={send} disabled={status === 'sending'}>
          <Send size={26} aria-hidden /> {status === 'sending' ? t.sending : t.send}
        </button>
      )}
    </div>
  )
}
