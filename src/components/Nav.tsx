import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import { motion, AnimatePresence } from 'motion/react'
import logo from '../assets/logo.png'
import MagneticButton from './MagneticButton'
import { useWaitlist } from '../context/WaitlistContext'

const navLinks = [
  { label: 'How it works', to: '/how-it-works' },
  { label: 'Sectors', to: '/#sectors' },
  { label: 'For investors & SMEs', to: '/#audience' },
  { label: 'Sharia & compliance', to: '/sharia' },
  { label: 'About us', to: '/about' },
  { label: 'FAQ', to: '/faq' },
  { label: 'News', to: '/news' },
]

export default function Nav() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const { openWaitlist } = useWaitlist()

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

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled ? 'border-b border-white/5 bg-navy-950/70 backdrop-blur-xl' : 'bg-transparent'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3 lg:px-10">
        <Link to="/" className="flex items-center gap-3" onClick={() => setOpen(false)}>
          <img src={logo} alt="TharwaQa" className="h-9 w-9 rounded-lg" />
          <span className="font-display text-lg tracking-tight text-[#f3f1ea]">TharwaQa</span>
        </Link>

        <nav className="hidden items-center gap-5 xl:gap-7 lg:flex">
          {navLinks.map((link) => (
            <NavLink
              key={link.label}
              to={link.to}
              className="text-sm text-smoke-100/80 transition-colors hover:text-gold-300"
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden lg:block">
          <MagneticButton
            onClick={() => openWaitlist()}
            strength={0.3}
            className="rounded-full bg-gradient-to-r from-gold-500 to-gold-300 px-5 py-2.5 text-sm font-semibold text-navy-950 shadow-md shadow-gold-500/20"
          >
            Join the waitlist
          </MagneticButton>
        </div>

        <button
          type="button"
          className="grid h-10 w-10 place-items-center rounded-lg border border-white/10 text-smoke-100 lg:hidden"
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
            className="overflow-hidden border-t border-white/5 bg-navy-950/95 backdrop-blur-lg lg:hidden"
          >
            <nav className="flex flex-col gap-1 px-6 py-4">
              {navLinks.map((link) => (
                <NavLink
                  key={link.label}
                  to={link.to}
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-2 py-3 text-base text-smoke-100/90 hover:bg-white/5"
                >
                  {link.label}
                </NavLink>
              ))}
              <button
                type="button"
                onClick={() => {
                  setOpen(false)
                  openWaitlist()
                }}
                className="mt-2 rounded-full bg-gradient-to-r from-gold-500 to-gold-300 px-5 py-3 text-center text-sm font-semibold text-navy-950"
              >
                Join the waitlist
              </button>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
