import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { LayoutDashboard, Menu, X } from 'lucide-react'
import { motion, AnimatePresence } from 'motion/react'
import logo from '../assets/logo.png'
import { homeFor, useAuth } from '../context/AuthContext'

const navLinks = [
  { label: 'Explore startups', to: '/opportunities' },
  { label: 'How it works', to: '/how-it-works' },
  { label: 'For investors', to: '/investors' },
  { label: 'For founders', to: '/startups' },
  { label: 'Sharia', to: '/sharia' },
  { label: 'About', to: '/about' },
  { label: 'FAQ', to: '/faq' },
]

export default function Nav() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const { profile } = useAuth()
  // Detail pages open on a dark cover, so the bar needs its frosted backing from the start.
  const { pathname } = useLocation()
  const solid = scrolled || open || pathname.startsWith('/opportunities/')

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm transition-colors ${isActive ? 'font-semibold text-brand-800' : 'text-smoke-100/80 hover:text-brand-700'}`

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        solid ? 'border-b border-white/70 bg-white/65 shadow-[0_8px_30px_-20px_rgba(31,51,102,0.35)] backdrop-blur-xl' : 'bg-transparent'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3 lg:px-10">
        <Link to="/" className="flex items-center gap-3" onClick={() => setOpen(false)}>
          <img src={logo} alt="" className="h-9 w-9 rounded-lg" />
          <span className="text-lg font-light tracking-tight text-ink">
            Tharwa<b className="font-semibold text-brand-800">Qa</b>
          </span>
        </Link>

        <nav className="hidden items-center gap-5 lg:flex xl:gap-7" aria-label="Main">
          {navLinks.map((link) => (
            <NavLink key={link.label} to={link.to} className={linkClass}>
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-4 lg:flex">
          {profile ? (
            <Link to={homeFor(profile)} className="btn-primary inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold">
              <LayoutDashboard size={15} /> Dashboard
            </Link>
          ) : (
            <>
              <Link to="/login" className="text-sm font-medium text-brand-800 hover:text-brand-600">
                Sign in
              </Link>
              <Link to="/signup" className="btn-primary rounded-full px-5 py-2.5 text-sm font-semibold">
                Get started
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="grid h-10 w-10 place-items-center rounded-lg border border-brand-900/12 bg-white/70 text-ink lg:hidden"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden border-t border-white/70 lg:hidden"
          >
            <nav className="flex flex-col gap-1 px-6 py-4" aria-label="Mobile">
              {navLinks.map((link) => (
                <NavLink
                  key={link.label}
                  to={link.to}
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-2 py-3 text-base text-smoke-100/90 hover:bg-white/70"
                >
                  {link.label}
                </NavLink>
              ))}
              {profile ? (
                <Link to={homeFor(profile)} onClick={() => setOpen(false)} className="btn-primary mt-2 rounded-full px-5 py-3 text-center text-sm font-semibold">
                  Go to dashboard
                </Link>
              ) : (
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <Link to="/login" onClick={() => setOpen(false)} className="btn-ghost rounded-full px-5 py-3 text-center text-sm font-semibold">
                    Sign in
                  </Link>
                  <Link to="/signup" onClick={() => setOpen(false)} className="btn-primary rounded-full px-5 py-3 text-center text-sm font-semibold">
                    Get started
                  </Link>
                </div>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
