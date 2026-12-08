import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { ShieldCheck } from 'lucide-react'
import logo from '../../assets/logo.png'
import { isDemoMode } from '../../lib/api'

interface Props {
  children: ReactNode
  aside?: { eyebrow: string; title: string; points: string[] }
  wide?: boolean
}

const defaultAside = {
  eyebrow: 'Sharia-first · Phase 1',
  title: 'Where Qatar’s ethical investors meet the businesses building its future.',
  points: [
    'Every startup screened for Shariah compliance',
    'Matched to your Maqasid priorities and SDGs',
    'Direct introductions — no funds held, ever',
  ],
}

export default function AuthShell({ children, aside = defaultAside, wide = false }: Props) {
  return (
    <div className="mesh-bg relative min-h-screen">
      <div className="grid min-h-screen lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <aside
          className="relative hidden overflow-hidden p-10 text-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col xl:p-14"
          style={{ background: 'linear-gradient(160deg, #14214a 0%, #2d4785 55%, #6f88c6 100%)' }}
        >
          <div
            className="pointer-events-none absolute inset-0 opacity-60"
            style={{
              background:
                'radial-gradient(50% 40% at 90% 0%, rgba(232,214,150,0.45), transparent 70%), radial-gradient(60% 50% at 0% 100%, rgba(157,178,230,0.5), transparent 70%)',
            }}
          />
          <svg className="pointer-events-none absolute -right-24 bottom-10 h-[420px] w-[420px] text-white/10" viewBox="0 0 200 200" fill="none" aria-hidden>
            {[0, 22.5, 45, 67.5].map((r) => (
              <rect key={r} x="45" y="45" width="110" height="110" stroke="currentColor" strokeWidth="0.8" transform={`rotate(${r} 100 100)`} />
            ))}
            <circle cx="100" cy="100" r="38" stroke="currentColor" strokeWidth="0.8" />
          </svg>

          <Link to="/" className="relative flex items-center gap-3">
            <img src={logo} alt="" className="h-10 w-10 rounded-xl ring-2 ring-white/30" />
            <span className="text-xl font-light tracking-tight">
              Tharwa<b className="font-semibold">Qa</b>
            </span>
          </Link>

          <div className="relative mt-auto">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gold-100/80">{aside.eyebrow}</p>
            <h2 className="mt-4 max-w-md text-3xl leading-tight font-light text-white xl:text-4xl">{aside.title}</h2>
            <ul className="mt-8 space-y-3">
              {aside.points.map((p) => (
                <li key={p} className="flex items-center gap-3 text-sm text-white/85">
                  <span className="grid h-7 w-7 place-items-center rounded-full bg-white/15">
                    <ShieldCheck size={14} />
                  </span>
                  {p}
                </li>
              ))}
            </ul>
          </div>
          <p className="relative mt-12 text-xs text-white/50">TharwaQa · QFC, Doha · Non-custodial, non-advisory platform</p>
        </aside>

        <main className="flex min-h-screen flex-col px-5 py-8 sm:px-10">
          <div className="flex items-center justify-between lg:justify-end">
            <Link to="/" className="flex items-center gap-2 lg:hidden">
              <img src={logo} alt="" className="h-9 w-9 rounded-lg" />
              <span className="text-lg font-light text-ink">
                Tharwa<b className="font-semibold">Qa</b>
              </span>
            </Link>
            <Link to="/" className="text-sm text-smoke-300 hover:text-brand-700">
              ← Back to site
            </Link>
          </div>
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className={`mx-auto my-auto w-full py-10 ${wide ? 'max-w-3xl' : 'max-w-md'}`}
          >
            {children}
          </motion.div>
          {isDemoMode && (
            <p className="mx-auto max-w-md text-center text-[11px] leading-relaxed text-smoke-500">
              Demo mode: accounts are stored only in this browser until the Supabase backend is connected.
            </p>
          )}
        </main>
      </div>
    </div>
  )
}
