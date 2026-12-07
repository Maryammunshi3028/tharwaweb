import { Link, useLocation } from 'react-router-dom'
import { motion } from 'motion/react'
import { UserPlus } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

/** Always-visible "Register" tab on the right edge of public pages (hidden once signed in). */
export default function SideRegister() {
  const { profile, loading } = useAuth()
  const { pathname } = useLocation()
  if (loading || profile || pathname === '/legal') return null
  return (
    <motion.div
      initial={{ x: 80 }}
      animate={{ x: 0 }}
      transition={{ delay: 1.2, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className="fixed right-0 top-1/2 z-40 hidden -translate-y-1/2 md:block"
    >
      <Link
        to="/signup"
        className="btn-gold flex flex-col items-center gap-2 rounded-l-2xl px-3 py-5 text-sm font-semibold shadow-xl transition hover:pr-5"
        aria-label="Register"
      >
        <UserPlus size={18} />
        <span className="[writing-mode:vertical-rl] rotate-180 tracking-wide">Register</span>
      </Link>
    </motion.div>
  )
}
