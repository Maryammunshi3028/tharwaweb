import type { ReactNode } from 'react'
import { Link, NavLink, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'motion/react'
import {
  Bell,
  Compass,
  FileEdit,
  Globe2,
  Handshake,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Building2,
  SlidersHorizontal,
  Users,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import logo from '../../assets/logo.png'
import { homeFor, useAuth } from '../../context/AuthContext'
import type { Role } from '../../lib/types'
import { Spinner } from './ui'
import { isDemoMode } from '../../lib/api'

const navByRole: Record<Role, { to: string; label: string; icon: LucideIcon; end?: boolean }[]> = {
  investor: [
    { to: '/dashboard', label: 'Home', icon: LayoutDashboard, end: true },
    { to: '/dashboard/explore', label: 'Explore', icon: Compass },
    { to: '/dashboard/interests', label: 'My interests', icon: Handshake },
    { to: '/dashboard/preferences', label: 'Preferences', icon: SlidersHorizontal },
  ],
  startup: [
    { to: '/startup', label: 'Home', icon: LayoutDashboard, end: true },
    { to: '/startup/listing', label: 'My listing', icon: FileEdit },
    { to: '/startup/interests', label: 'Investor interest', icon: Handshake },
  ],
  admin: [
    { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/admin/startups', label: 'Startups', icon: Building2 },
    { to: '/admin/review', label: 'Review queue', icon: ListChecks },
    { to: '/admin/interests', label: 'Interests', icon: Handshake },
    { to: '/admin/users', label: 'Users', icon: Users },
  ],
}

/** Guards a route: must be signed in, have the role, and (optionally) be onboarded. */
export function RequireAuth({ role, onboarded = true, children }: { role: Role; onboarded?: boolean; children: ReactNode }) {
  const { session, profile, loading } = useAuth()
  const location = useLocation()
  if (loading)
    return (
      <div className="mesh-bg grid min-h-screen place-items-center text-brand-700">
        <Spinner className="h-6 w-6" />
      </div>
    )
  if (!session || !profile) return <Navigate to={`/login?next=${encodeURIComponent(location.pathname)}`} replace />
  if (profile.role !== role) return <Navigate to={homeFor(profile)} replace />
  if (onboarded && !profile.onboarded) return <Navigate to={homeFor(profile)} replace />
  return <>{children}</>
}

export default function AppShell({ role }: { role: Role }) {
  const { profile, signOut } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const items = navByRole[role]
  const first = profile?.fullName.split(' ')[0] ?? ''

  const doSignOut = async () => {
    await signOut()
    navigate('/', { replace: true })
  }

  return (
    <RequireAuth role={role}>
      <div className="min-h-screen lg:grid lg:grid-cols-[260px_1fr]">
        {/* Sidebar (desktop) */}
        <aside className="sticky top-0 hidden h-screen flex-col border-r border-white/80 bg-white/55 px-5 py-6 backdrop-blur-xl lg:flex">
          <Link to="/" className="flex items-center gap-3 px-2">
            <img src={logo} alt="" className="h-9 w-9 rounded-xl" />
            <span className="text-lg font-light text-ink">
              Tharwa<b className="font-semibold">Qa</b>
            </span>
          </Link>
          <p className="mt-8 px-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-smoke-500">
            {role === 'investor' ? 'Investor' : role === 'startup' ? 'Startup' : 'Admin'}
          </p>
          <nav className="mt-2 flex flex-col gap-1">
            {items.map((it) => (
              <NavLink
                key={it.to}
                to={it.to}
                end={it.end}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${
                    isActive ? 'btn-primary font-medium' : 'text-smoke-100 hover:bg-white/80'
                  }`
                }
              >
                <it.icon size={17} /> {it.label}
              </NavLink>
            ))}
            <Link to="/opportunities" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-smoke-100 hover:bg-white/80">
              <Globe2 size={17} /> Public site
            </Link>
          </nav>

          <div className="mt-auto rounded-2xl bg-white/80 p-4">
            <p className="truncate text-sm font-semibold text-ink">{profile?.fullName}</p>
            <p className="truncate text-xs text-smoke-300">{profile?.organisation ?? profile?.email}</p>
            <button type="button" onClick={doSignOut} className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-smoke-300 hover:text-rose-600">
              <LogOut size={13} /> Sign out
            </button>
          </div>
        </aside>

        <div className="min-w-0 pb-24 lg:pb-10">
          {/* Top bar */}
          <header className="sticky top-0 z-30 border-b border-white/70 bg-white/40 backdrop-blur-xl">
            <div className={`mx-auto flex items-center justify-between px-5 py-4 lg:px-10 ${role === 'admin' ? 'max-w-7xl' : 'max-w-6xl'}`}>
              <p className="text-lg font-light text-ink">
                Hi, <b className="font-semibold">{first}</b>
              </p>
              <div className="flex items-center gap-2">
                {isDemoMode && <span className="hidden rounded-full bg-gold-100 px-3 py-1 text-[11px] font-medium text-gold-700 sm:inline">Demo mode</span>}
                <span className="grid h-10 w-10 place-items-center rounded-full bg-white/80 text-brand-700 shadow-sm" title="Notifications">
                  <Bell size={18} />
                </span>
                <button type="button" onClick={doSignOut} className="grid h-10 w-10 place-items-center rounded-full bg-white/80 text-smoke-300 shadow-sm lg:hidden" aria-label="Sign out">
                  <LogOut size={17} />
                </button>
              </div>
            </div>
          </header>

          <motion.main
            key={location.pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className={`mx-auto px-5 py-8 lg:px-10 ${role === 'admin' ? 'max-w-7xl' : 'max-w-6xl'}`}
          >
            <Outlet />
          </motion.main>
        </div>

        {/* Bottom tab bar (mobile) — mirrors the app */}
        <nav className="fixed inset-x-3 bottom-3 z-40 flex justify-around rounded-2xl border border-white/80 bg-white/85 px-2 py-2 shadow-xl backdrop-blur-xl lg:hidden">
          {items.map((it) => (
            <NavLink
              key={it.to}
              to={it.to}
              end={it.end}
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 rounded-xl px-3 py-1.5 text-[10px] ${isActive ? 'text-brand-700' : 'text-smoke-500'}`
              }
            >
              <it.icon size={19} /> {it.label}
            </NavLink>
          ))}
        </nav>
      </div>
    </RequireAuth>
  )
}
