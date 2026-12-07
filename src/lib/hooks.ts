import { useCallback, useEffect, useState } from 'react'
import { api } from './api'
import type { Startup } from './types'
import { useAuth } from '../context/AuthContext'

export function usePublishedStartups() {
  const [startups, setStartups] = useState<Startup[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  useEffect(() => {
    let alive = true
    api
      .listPublished()
      .then((s) => alive && setStartups(s))
      .catch((e: Error) => alive && setError(e.message))
    return () => {
      alive = false
    }
  }, [])
  return { startups, error }
}

export function useSaved() {
  const { session } = useAuth()
  const [saved, setSaved] = useState<string[]>([])
  useEffect(() => {
    if (!session) {
      setSaved([])
      return
    }
    api.listSaved(session.userId).then(setSaved).catch(() => setSaved([]))
  }, [session])
  const toggle = useCallback(
    async (startupId: string) => {
      if (!session) return false
      setSaved(await api.toggleSaved(session.userId, startupId))
      return true
    },
    [session],
  )
  return { saved, toggle, canSave: !!session }
}

export function useDocumentTitle(title: string) {
  useEffect(() => {
    const prev = document.title
    document.title = `${title} · TharwaQa`
    return () => {
      document.title = prev
    }
  }, [title])
}
