import { createAdminClient } from '@/lib/supabase/admin'

// Vercel Cron (vercel.json) calls this daily so the free Supabase project never pauses (SPEC: free-tier limits).
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET
  if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`) {
    return new Response('Unauthorized', { status: 401 })
  }
  const { error } = await createAdminClient().from('topics').select('id', { count: 'exact', head: true })
  return error ? new Response(error.message, { status: 500 }) : Response.json({ ok: true })
}
