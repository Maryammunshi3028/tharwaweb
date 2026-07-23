import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import type { ReactNode } from 'react'

export type WaitlistRole = 'investor' | 'sme'

interface WaitlistContextValue {
  isOpen: boolean
  defaultRole: WaitlistRole
  openWaitlist: (role?: WaitlistRole) => void
  closeWaitlist: () => void
}

const WaitlistContext = createContext<WaitlistContextValue | null>(null)

export function WaitlistProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false)
  const [defaultRole, setDefaultRole] = useState<WaitlistRole>('investor')

  const openWaitlist = useCallback((role: WaitlistRole = 'investor') => {
    setDefaultRole(role)
    setIsOpen(true)
  }, [])

  const closeWaitlist = useCallback(() => setIsOpen(false), [])

  const value = useMemo(
    () => ({ isOpen, defaultRole, openWaitlist, closeWaitlist }),
    [isOpen, defaultRole, openWaitlist, closeWaitlist],
  )

  return <WaitlistContext.Provider value={value}>{children}</WaitlistContext.Provider>
}

export function useWaitlist() {
  const ctx = useContext(WaitlistContext)
  if (!ctx) throw new Error('useWaitlist must be used within a WaitlistProvider')
  return ctx
}
