// Integration test against the real Supabase project (SPEC: Testing Strategy). Needs test accounts in
// .env.test.local (see README "RLS tests"); skipped when they are missing so `npm test` still runs offline.
import { existsSync } from 'node:fs'
import { createClient } from '@supabase/supabase-js'
import { describe, expect, it } from 'vitest'

for (const file of ['.env.local', '.env.test.local']) if (existsSync(file)) process.loadEnvFile(file)
const env = process.env
const ready = Boolean(env.NEXT_PUBLIC_SUPABASE_URL && env.TEST_PARTICIPANT_EMAIL && env.TEST_TEACHER_EMAIL && env.TEST_OTHER_PARTICIPANT_ID)

const client = () =>
  createClient(env.NEXT_PUBLIC_SUPABASE_URL!, env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } })

async function signedIn(who: 'PARTICIPANT' | 'TEACHER') {
  const c = client()
  const { data, error } = await c.auth.signInWithPassword({ email: env[`TEST_${who}_EMAIL`]!, password: env[`TEST_${who}_PASSWORD`]! })
  if (error) throw error
  return { c, userId: data.user.id }
}

describe.skipIf(!ready)('RLS', () => {
  it('a participant reads only their own profile', async () => {
    const { c, userId } = await signedIn('PARTICIPANT')
    const { data } = await c.from('profiles').select('id')
    expect(data?.map((r) => r.id)).toEqual([userId])
  })

  it('a participant cannot promote themselves or change their level', async () => {
    const { c, userId } = await signedIn('PARTICIPANT')
    expect((await c.from('profiles').update({ role: 'admin' }).eq('id', userId)).error).not.toBeNull()
    expect((await c.from('profiles').update({ level: 'graduated' }).eq('id', userId)).error).not.toBeNull()
  })

  it("a participant cannot read another participant's submissions or recordings", async () => {
    const { c } = await signedIn('PARTICIPANT')
    const { data } = await c.from('submissions').select('id').eq('participant_id', env.TEST_OTHER_PARTICIPANT_ID!)
    expect(data).toEqual([])
    const { data: files } = await c.storage.from('recordings').list(env.TEST_OTHER_PARTICIPANT_ID!)
    expect(files ?? []).toEqual([])
  })

  it('a participant cannot write assessments', async () => {
    const { c, userId } = await signedIn('PARTICIPANT')
    const { error } = await c.from('assessments').insert({ participant_id: userId, source: 'live', decision: 'proficient' })
    expect(error).not.toBeNull()
  })

  it('a teacher can read every profile', async () => {
    const { c } = await signedIn('TEACHER')
    const { data } = await c.from('profiles').select('id').eq('id', env.TEST_OTHER_PARTICIPANT_ID!)
    expect(data).toHaveLength(1)
  })

  it('a logged-out visitor reads nothing', async () => {
    const { data } = await client().from('profiles').select('id')
    expect(data).toEqual([])
  })
})
