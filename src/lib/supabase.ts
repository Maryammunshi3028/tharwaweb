import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabaseConfigured = Boolean(url && anonKey)

if (!supabaseConfigured) {
  // eslint-disable-next-line no-console
  console.warn(
    '[supabase] VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY are not set — waitlist submissions will be logged locally instead of sent to Supabase. See supabase/README.md.',
  )
}

// Falls back to a placeholder client when unconfigured so the app never
// crashes on missing env vars in dev — submissions are guarded separately
// in useWaitlistSubmit() by checking supabaseConfigured first.
export const supabase = createClient(
  url || 'https://placeholder.supabase.co',
  anonKey || 'placeholder-anon-key',
)
