import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabaseConfigured = Boolean(url && anonKey)

if (!supabaseConfigured) {
  // eslint-disable-next-line no-console
  console.warn(
    '[supabase] VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY are not set — running in demo mode (data stays in this browser). See supabase/README.md.',
  )
}

// Falls back to a placeholder client when unconfigured so the app never
// crashes on missing env vars in dev — src/lib/api.ts switches to the
// local demo backend whenever supabaseConfigured is false.
export const supabase = createClient(
  url || 'https://placeholder.supabase.co',
  anonKey || 'placeholder-anon-key',
)
