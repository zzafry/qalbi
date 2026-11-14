import 'server-only'
import { createClient } from '@supabase/supabase-js'

// Bypasses RLS. Only for creating participants, resetting card passwords and cron jobs.
// Callers must check the user's role first.
export const createAdminClient = () =>
  createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
