import { useRef } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import type { MouseEvent as ReactMouseEvent } from 'react'
import { ShieldCheck, Home, Users, Briefcase, HeartHandshake } from 'lucide-react'

const impact = [
  { icon: Home, value: '105+', label: 'Homes supported' },
  { icon: Users, value: '205+', label: 'Families supported' },
  { icon: Briefcase, value: '65+', label: 'Jobs created' },
  { icon: HeartHandshake, value: '5+', label: 'Communities supported' },
]

const sectors = [
  { label: 'Agritech', pct: 42, color: '#3a5699' },
  { label: 'Local SMEs', pct: 58, color: '#b8992f' },
  { label: 'Marine support', pct: 31, color: '#9db2e6' },
  { label: 'Community & charity', pct: 67, color: '#eac588' },
]

export default function PhoneMockup({ className = '', width = 220 }: { className?: string; width?: number }) {
  const reduced = useReducedMotion()
  const wrapRef = useRef<HTMLDivElement>(null)
  const cardRef = useRef<HTMLDivElement>(null)
  const maxTilt = 9

  function handleMove(e: ReactMouseEvent<HTMLDivElement>) {
    if (reduced) return
    const wrap = wrapRef.current
    const card = cardRef.current
    if (!wrap || !card) return
    const rect = wrap.getBoundingClientRect()
    const x = (e.clientX - rect.left) / rect.width - 0.5
    const y = (e.clientY - rect.top) / rect.height - 0.5
    card.style.setProperty('--ry', `${x * maxTilt * 2}deg`)
    card.style.setProperty('--rx', `${-y * maxTilt * 2}deg`)
  }

  function handleLeave() {
    const card = cardRef.current
    if (!card) return
    card.style.setProperty('--rx', '0deg')
    card.style.setProperty('--ry', '0deg')
  }

  return (
    <motion.div
      className={className}
      animate={reduced ? {} : { y: [0, -14, 0] }}
      transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
    >
      <div
        ref={wrapRef}
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
        style={{ perspective: '1400px' }}
      >
        <div
          ref={cardRef}
          style={{
            transform: 'rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg))',
            transition: 'transform 0.2s ease-out',
            transformStyle: 'preserve-3d',
            width,
          }}
          className="relative mx-auto rounded-[2.2rem] border border-brand-900/14 bg-gradient-to-b from-navy-800 to-navy-950 p-2.5 shadow-2xl shadow-brand-900/15"
        >
          <div className="absolute left-1/2 top-2.5 h-1.5 w-14 -translate-x-1/2 rounded-full bg-brand-950/30" />
          <div className="overflow-hidden rounded-[1.7rem] border border-brand-900/12 bg-gradient-to-b from-navy-900 to-navy-950">
            <div className="flex items-center justify-between px-4 pt-6 pb-1">
              <span className="font-display text-[11px] tracking-wide text-smoke-100">Impact Tracker</span>
              <span className="flex items-center gap-1 rounded-full bg-emerald-400/10 px-2 py-0.5 text-[9px] text-emerald-300">
                <ShieldCheck size={11} /> Halal
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 px-4 pt-4">
              {impact.map((item) => (
                <div key={item.label} className="rounded-xl border border-brand-900/10 bg-white/70 p-2.5">
                  <item.icon size={13} className="text-gold-300" />
                  <p className="font-numeric mt-1.5 text-base font-semibold text-ink">{item.value}</p>
                  <p className="text-[8.5px] leading-tight text-smoke-400">{item.label}</p>
                </div>
              ))}
            </div>

            <div className="mt-4 space-y-2.5 px-4 pb-6">
              <p className="text-[9px] uppercase tracking-[0.1em] text-smoke-400">Impact by sector</p>
              {sectors.map((s) => (
                <div key={s.label}>
                  <div className="mb-1 flex items-center justify-between text-[9px] text-smoke-300">
                    <span>{s.label}</span>
                    <span className="font-numeric">{s.pct}%</span>
                  </div>
                  <div className="h-1 overflow-hidden rounded-full bg-white/75">
                    <motion.div
                      className="h-full rounded-full"
                      style={{ background: s.color }}
                      initial={{ width: 0 }}
                      whileInView={{ width: `${s.pct}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
