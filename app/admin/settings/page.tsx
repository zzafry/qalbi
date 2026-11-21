import { CircleCheck } from 'lucide-react'
import { SubmitButton } from '@/components/SubmitButton'
import { requireRole } from '@/lib/auth'
import { saveSettings } from './actions'

export default async function Settings({ searchParams }: PageProps<'/admin/settings'>) {
  const { saved } = (await searchParams) as { saved?: string }
  const { supabase } = await requireRole('admin')
  const { data } = await supabase.from('settings').select('key, value')
  const get = (key: string) => data?.find((s) => s.key === key)?.value ?? ''
  return (
    <>
      <div className="stack-sm">
        <h1>Settings</h1>
        <p className="muted">The daily target participants see on “Today’s target”.</p>
      </div>
      {saved && (
        <p className="card soft success row" role="status">
          <CircleCheck aria-hidden /> Daily target saved.
        </p>
      )}
      <form action={saveSettings} className="card stack">
        <label>
          Daily target (BM)
          <textarea name="daily_target_ms" rows={3} defaultValue={get('daily_target_ms')} required />
        </label>
        <label>
          Daily target (EN)
          <textarea name="daily_target_en" rows={3} defaultValue={get('daily_target_en')} required />
        </label>
        <SubmitButton pendingLabel="Saving…">Save</SubmitButton>
      </form>
    </>
  )
}
