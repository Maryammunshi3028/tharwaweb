import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { api } from '../lib/api'
import type { Session } from '../lib/api'
import type { Profile } from '../lib/types'

interface AuthContextValue {
  session: Session | null
  profile: Profile | null
  loading: boolean
  refreshProfile: () => Promise<Profile | null>
  setProfile: (p: Profile) => void
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)

  const loadProfile = useCallback(async (s: Session | null) => {
    if (!s) {
      setProfile(null)
      return null
    }
    // Right after sign-up the profile row may take a moment to appear (DB trigger).
    for (let attempt = 0; attempt < 4; attempt++) {
      const p = await api.getProfile(s.userId)
      if (p) {
        setProfile(p)
        return p
      }
      await new Promise((r) => setTimeout(r, 400))
    }
    setProfile(null)
    return null
  }, [])

  useEffect(() => {
    let alive = true
    api.getSession().then(async (s) => {
      if (!alive) return
      setSession(s)
      await loadProfile(s)
      if (alive) setLoading(false)
    })
    const unsubscribe = api.onAuthChange(async (s) => {
      setSession(s)
      await loadProfile(s)
      setLoading(false)
    })
    return () => {
      alive = false
      unsubscribe()
    }
  }, [loadProfile])

  const refreshProfile = useCallback(() => loadProfile(session), [loadProfile, session])

  const signOut = useCallback(async () => {
    await api.signOut()
    setSession(null)
    setProfile(null)
  }, [])

  const value = useMemo(
    () => ({ session, profile, loading, refreshProfile, setProfile, signOut }),
    [session, profile, loading, refreshProfile, signOut],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider')
  return ctx
}

/** Where a signed-in user should land. */
export function homeFor(profile: Profile | null) {
  if (!profile) return '/login'
  if (profile.role === 'admin') return '/admin'
  if (!profile.onboarded) return profile.role === 'startup' ? '/onboarding/startup' : '/onboarding/investor'
  return profile.role === 'startup' ? '/startup' : '/dashboard'
}
