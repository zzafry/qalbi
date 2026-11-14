'use server'

import { revalidatePath } from 'next/cache'
import { headers } from 'next/headers'
import { requireRole } from '@/lib/auth'
import { cardEmail, cardUrl, newLoginCode, newPassword } from '@/lib/card'
import { createAdminClient } from '@/lib/supabase/admin'

export type CardResult = { name: string; url: string } | { error: string } | null

// Cards must point at production even when printed from a preview deploy, so prefer the configured URL.
async function siteOrigin() {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, '')
  const h = await headers()
  return `${h.get('x-forwarded-proto') ?? 'http'}://${h.get('host')}`
}

// A1: record consent and create the participant's account. The password only ever lives on the card.
export async function registerParticipant(_: CardResult, form: FormData): Promise<CardResult> {
  await requireRole('admin')
  const name = String(form.get('name') ?? '').trim()
  const consentAt = String(form.get('consent_at') ?? '')
  const witness = String(form.get('consent_witness') ?? '').trim()
  if (!name || !/^\d{4}-\d{2}-\d{2}$/.test(consentAt) || !witness) return { error: 'Name, consent date and witness are required.' }

  const code = newLoginCode()
  const password = newPassword()
  const { error } = await createAdminClient().auth.admin.createUser({
    email: cardEmail(code),
    password,
    email_confirm: true,
    user_metadata: { name, login_code: code, consent_at: consentAt, consent_witness: witness },
  })
  if (error) return { error: error.message }
  revalidatePath('/admin/participants')
  return { name, url: cardUrl(await siteOrigin(), code, password) }
}

// Reprinting rotates the password, so the old card stops working.
export async function reprintCard(_: CardResult, form: FormData): Promise<CardResult> {
  const { supabase } = await requireRole('admin')
  const { data: p } = await supabase
    .from('profiles')
    .select('id, name, login_code')
    .eq('id', String(form.get('id')))
    .eq('role', 'participant')
    .single()
  if (!p?.login_code) return { error: 'Participant not found.' }
  const password = newPassword()
  const { error } = await createAdminClient().auth.admin.updateUserById(p.id, { password })
  if (error) return { error: error.message }
  return { name: p.name, url: cardUrl(await siteOrigin(), p.login_code, password) }
}
