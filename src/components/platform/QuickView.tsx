import { useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowRight, Check, MapPin, ShieldCheck, Sparkles, X } from 'lucide-react'
import type { Startup } from '../../lib/types'
import { useAuth } from '../../context/AuthContext'
import { halalScore, matchStartup } from '../../lib/matching'
import { CONTRACTS, SHARIAH_STATUS, sdgById } from '../../lib/taxonomy'
import { Logo, MaqasidBars, Pill, Ring, SdgBadge, StartupCover } from './ui'

/**
 * "Connect now": signed-out visitors go through investor sign-up and land back on the
 * startup with the Expression of Interest form open; signed-in investors go straight there.
 */
export function useConnect() {
  const navigate = useNavigate()
  const { profile } = useAuth()
  return (s: Startup) => {
    const target = `/opportunities/${s.slug}?connect=1`
    if (!profile) navigate(`/signup?role=investor&next=${encodeURIComponent(target)}`)
    else navigate(profile.role === 'investor' ? target : `/opportunities/${s.slug}`)
  }
}

export default function QuickView({ startup: s, onClose }: { startup: Startup | null; onClose: () => void }) {
  const connect = useConnect()
  const { profile } = useAuth()

  useEffect(() => {
    if (!s) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [s, onClose])

  const prefs = profile?.role === 'investor' ? profile.preferences : undefined

  return (
    <AnimatePresence>
      {s && (
        <motion.div className="fixed inset-0 z-[95]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <button type="button" className="absolute inset-0 bg-brand-950/35 backdrop-blur-sm" onClick={onClose} aria-label="Close quick view" />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label={`${s.name} quick view`}
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            data-lenis-prevent
            className="absolute inset-y-0 right-0 flex w-full max-w-lg flex-col overflow-hidden bg-gradient-to-b from-white to-brand-50 shadow-2xl sm:rounded-l-[2rem]"
          >
            <StartupCover sector={s.sector} name={s.name} className="shrink-0 px-6 pt-6 pb-8">
              <div className="relative flex items-start justify-between">
                <span className="rounded-full bg-white/20 px-3 py-1 text-xs text-white backdrop-blur">{s.sector}</span>
                <button type="button" onClick={onClose} className="grid h-9 w-9 place-items-center rounded-full bg-white/90 text-ink shadow" aria-label="Close">
                  <X size={16} />
                </button>
              </div>
              <div className="relative mt-6 flex items-center gap-4">
                <Logo name={s.name} sector={s.sector} size={58} />
                <div>
                  <h2 className="text-2xl font-light text-white">{s.name}</h2>
                  <p className="inline-flex items-center gap-1 text-xs text-white/80">
                    <MapPin size={12} /> {s.city} · {s.stage} · since {s.foundedYear}
                  </p>
                </div>
              </div>
            </StartupCover>

            <div className="flex-1 space-y-6 overflow-y-auto px-6 py-6">
              <p className="text-lg leading-snug font-light text-ink">{s.tagline}</p>

              <div className="flex items-center gap-4 rounded-2xl bg-white/80 p-4">
                <Ring value={halalScore(s)} size={70} stroke={7} color={halalScore(s) >= 99 ? '#2d4785' : '#b8992f'} label={`${halalScore(s)}`} sublabel="halal" />
                <div className="space-y-1.5">
                  <Pill tone={SHARIAH_STATUS[s.shariah.status].tone}>
                    <ShieldCheck size={11} /> {SHARIAH_STATUS[s.shariah.status].label}
                  </Pill>
                  <p className="text-xs leading-relaxed text-smoke-300">
                    {s.shariah.halalRevenuePct}% halal revenue · {s.shariah.debtRatioPct}% interest-bearing debt
                    {s.shariah.purificationPct > 0 ? ` · purify ${s.shariah.purificationPct}%` : ' · nothing to purify'}
                  </p>
                </div>
              </div>

              {prefs && (
                <div className="flex items-center gap-2 rounded-2xl bg-gold-100 px-4 py-3 text-sm text-gold-700">
                  <Sparkles size={16} /> {matchStartup(s, prefs).score}% match with your values
                </div>
              )}

              <section>
                <h3 className="text-sm font-semibold text-ink">What they do</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-smoke-300">{s.description}</p>
              </section>

              {s.whyInvest.length > 0 && (
                <section>
                  <h3 className="text-sm font-semibold text-ink">Why it’s worth a look</h3>
                  <ul className="mt-2 space-y-2">
                    {s.whyInvest.map((w) => (
                      <li key={w.title} className="flex gap-2 text-sm">
                        <Check size={16} className="mt-0.5 shrink-0 text-emerald-600" />
                        <span>
                          <b className="font-semibold text-ink">{w.title}.</b> <span className="text-smoke-300">{w.body}</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {s.impactMetrics.length > 0 && (
                <div className="grid grid-cols-3 gap-2">
                  {s.impactMetrics.map((m) => (
                    <div key={m.label} className="rounded-2xl bg-white/80 p-3 text-center">
                      <p className="font-numeric text-xl font-light text-ink">{m.value}</p>
                      <p className="text-[11px] leading-tight text-smoke-300">{m.label}</p>
                    </div>
                  ))}
                </div>
              )}

              <section>
                <h3 className="text-sm font-semibold text-ink">Maqasid it serves</h3>
                <div className="mt-3">
                  <MaqasidBars values={s.maqasid} highlight={prefs?.maqasid ?? []} />
                </div>
              </section>

              <section>
                <h3 className="text-sm font-semibold text-ink">SDGs it moves</h3>
                <ul className="mt-2 space-y-2">
                  {s.sdgs.map((g) => (
                    <li key={g} className="flex items-center gap-2 text-sm text-ink">
                      <SdgBadge id={g} /> {sdgById[g]?.name}
                    </li>
                  ))}
                </ul>
              </section>

              <p className="text-xs text-smoke-500">
                Halal structures offered: {s.contracts.map((c) => CONTRACTS.find((x) => x.key === c)?.name ?? c).join(', ')} · Looking for {s.fundingSought}
              </p>
            </div>

            <div className="shrink-0 border-t border-brand-900/8 bg-white/90 px-6 py-4 backdrop-blur">
              <div className="flex gap-3">
                <button type="button" onClick={() => connect(s)} className="btn-primary flex flex-1 items-center justify-center gap-2 rounded-full px-5 py-3.5 text-sm font-semibold">
                  Connect now <ArrowRight size={16} />
                </button>
                <Link to={`/opportunities/${s.slug}`} className="btn-ghost rounded-full px-5 py-3.5 text-sm font-medium">
                  Full profile
                </Link>
              </div>
              <p className="mt-2 text-center text-[11px] text-smoke-500">Connecting shares contact details both ways. No money moves through TharwaQa.</p>
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
