import { createContext, useCallback, useContext, useMemo } from 'react'
import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'

/*
 * The site launched with a waitlist modal. Now that real accounts exist, every
 * "register" CTA routes into the sign-up flow instead — the hook name is kept so
 * existing sections keep working unchanged.
 */
export type WaitlistRole = 'investor' | 'sme'

interface WaitlistContextValue {
  openWaitlist: (role?: WaitlistRole) => void
}

const WaitlistContext = createContext<WaitlistContextValue | null>(null)

export function WaitlistProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate()
  const openWaitlist = useCallback(
    (role?: WaitlistRole) => navigate(role ? `/signup?role=${role === 'sme' ? 'startup' : 'investor'}` : '/signup'),
    [navigate],
  )
  const value = useMemo(() => ({ openWaitlist }), [openWaitlist])
  return <WaitlistContext.Provider value={value}>{children}</WaitlistContext.Provider>
}

export function useWaitlist() {
  const ctx = useContext(WaitlistContext)
  if (!ctx) throw new Error('useWaitlist must be used within a WaitlistProvider')
  return ctx
}
