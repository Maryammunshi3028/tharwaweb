import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { applySeo, isPrivatePath, routeSeo } from './seo'

/**
 * Applies the title/description from routes.json on every navigation, and marks
 * signed-in areas (dashboards, admin, onboarding) as noindex. Pages with their own
 * metadata (startup profiles) call useSeo, which runs after this for that route.
 */
export default function RouteSeo() {
  const { pathname } = useLocation()
  useEffect(() => {
    const path = pathname.length > 1 ? pathname.replace(/\/$/, '') : pathname
    const known = routeSeo(path)
    if (known) applySeo(known)
    else if (isPrivatePath(path))
      applySeo({ title: document.title, description: 'Your TharwaQa account.', path, noindex: true })
  }, [pathname])
  return null
}
