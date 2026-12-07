import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import {
  ArrowDown,
  ArrowRight,
  BadgeCheck,
  Eye,
  GraduationCap,
  HandCoins,
  Handshake,
  MapPin,
  Rocket,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  UserPlus,
  X,
} from 'lucide-react'
import GradientBlobs from '../components/GradientBlobs'
import Reveal from '../components/Reveal'
import StartupCard from '../components/platform/StartupCard'
import QuickView, { useConnect } from '../components/platform/QuickView'
import { Logo, Ring, SdgBadge, Spinner, StartupCover } from '../components/platform/ui'
import { useAuth } from '../context/AuthContext'
import { usePublishedStartups, useSaved } from '../lib/hooks'
import { halalScore, matchStartup } from '../lib/matching'
import { MAQASID, maqasidByKey, SDGS } from '../lib/taxonomy'
import type { MaqasidKey, Startup } from '../lib/types'

type ShariahFilter = 'all' | 'compliant' | 'certified'

/** Casual one-liners for each Maqasid — the front page voice. */
const maqasidVibes: Record<MaqasidKey, string> = {
  din: 'Halal from the inside out — what they sell, how they’re funded, how they earn.',
  nafs: 'Keeps people healthy, safe and well. Clean water, care, clean energy.',
  aql: 'Makes people smarter. Tutoring, STEM, ethical tech — never mind-numbing stuff.',
  nasl: 'Good for families and the next generation. Food, housing, care, community.',
  mal: 'Grows wealth the clean way — real assets, real revenue, no riba, no gambling.',
}

export default function Home() {
  const { startups } = usePublishedStartups()
  const [quick, setQuick] = useState<Startup | null>(null)
  const exploreRef = useRef<HTMLElement>(null)
  const [maqasidFilter, setMaqasidFilter] = useState<MaqasidKey | null>(null)

  const scrollToExplore = () => exploreRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })

  return (
    <>
      <Hero startups={startups} onExplore={scrollToExplore} onOpen={setQuick} />
      <StandFor />
      <Explore ref={exploreRef} startups={startups} onOpen={setQuick} maqasid={maqasidFilter} setMaqasid={setMaqasidFilter} />
      <MaqasidBand
        startups={startups}
        onPick={(k) => {
          setMaqasidFilter(k)
          scrollToExplore()
        }}
      />
      <HowItWorks />
      <HalalCheck />
      <FinalCta />
      <QuickView startup={quick} onClose={() => setQuick(null)} />
    </>
  )
}

/* ------------------------------------------------------------------ */

function Hero({ startups, onExplore, onOpen }: { startups: Startup[] | null; onExplore: () => void; onOpen: (s: Startup) => void }) {
  const featured = useMemo(() => (startups ?? []).filter((s) => s.featured).concat((startups ?? []).filter((s) => !s.featured)).slice(0, 5), [startups])
  const [i, setI] = useState(0)
  useEffect(() => {
    if (featured.length < 2) return
    const t = setInterval(() => setI((x) => (x + 1) % featured.length), 4200)
    return () => clearInterval(t)
  }, [featured.length])
  const current = featured[i]
  const connect = useConnect()

  const live = startups?.length ?? 0
  const avgHalal = live ? Math.round(startups!.reduce((s, x) => s + halalScore(x), 0) / live) : 0
  const sdgCount = new Set((startups ?? []).flatMap((s) => s.sdgs)).size

  return (
    <section className="relative isolate overflow-hidden pt-28 pb-16 lg:pt-36 lg:pb-24">
      <div className="mesh-bg absolute inset-0 -z-20" />
      <GradientBlobs variant="hero" />
      <div className="mx-auto grid max-w-7xl items-center gap-14 px-6 lg:grid-cols-[1.1fr_1fr] lg:px-10">
        <div>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 rounded-full border border-gold-500/30 bg-white/70 px-4 py-1.5 text-xs font-medium text-gold-700"
          >
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" /> {live || '—'} startups live in Qatar right now
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="mt-6 text-5xl leading-[1.04] font-light tracking-tight text-ink sm:text-6xl lg:text-7xl"
          >
            Back the startups building Qatar, <span className="shimmer-text font-semibold">the halal way.</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="mt-6 max-w-xl text-lg leading-relaxed text-smoke-300"
          >
            TharwaQa is where local founders and ethical investors find each other. Every startup is Shariah-checked, tagged with
            the SDGs it moves and the Maqasid it serves — so you can see what your money would actually do before you connect.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="mt-8 flex flex-wrap items-center gap-3"
          >
            <button type="button" onClick={onExplore} className="btn-primary inline-flex items-center gap-2 rounded-full px-7 py-4 text-sm font-semibold">
              Explore startups <ArrowDown size={16} />
            </button>
            <Link to="/signup" className="btn-gold inline-flex items-center gap-2 rounded-full px-7 py-4 text-sm font-semibold">
              <UserPlus size={16} /> Register
            </Link>
            <Link to="/signup?role=startup" className="px-2 text-sm font-medium text-brand-700 hover:underline">
              Got a startup? List it →
            </Link>
          </motion.div>

          <motion.dl
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.45 }}
            className="mt-12 grid max-w-xl grid-cols-4 gap-3"
          >
            {[
              [String(live || '—'), 'startups live'],
              [avgHalal ? String(avgHalal) : '—', 'avg halal score'],
              [String(sdgCount || '—'), 'SDGs covered'],
              ['5', 'Maqasid screened'],
            ].map(([v, l]) => (
              <div key={l} className="rounded-2xl bg-white/60 px-3 py-3 text-center backdrop-blur">
                <dt className="sr-only">{l}</dt>
                <dd className="font-numeric text-2xl font-light text-ink">{v}</dd>
                <p className="text-[11px] leading-tight text-smoke-300">{l}</p>
              </div>
            ))}
          </motion.dl>
        </div>

        {/* Live preview stack, in the style of the app */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="relative mx-auto w-full max-w-md lg:max-w-none"
        >
          <div className="frost-card rounded-[2rem] p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm font-light text-ink">
                Trending <b className="font-semibold text-brand-800">now</b>
              </p>
              <div className="flex gap-1">
                {featured.map((f, k) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setI(k)}
                    aria-label={`Show ${f.name}`}
                    className={`h-1.5 rounded-full transition-all ${k === i ? 'w-6 bg-brand-700' : 'w-1.5 bg-brand-900/15'}`}
                  />
                ))}
              </div>
            </div>
            <div className="relative mt-4 h-[330px] overflow-hidden rounded-3xl">
              {!current ? (
                <div className="grid h-full place-items-center text-brand-700">
                  <Spinner className="h-6 w-6" />
                </div>
              ) : (
                <AnimatePresence mode="wait">
                  <motion.div
                    key={current.id}
                    initial={{ opacity: 0, x: 40 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -40 }}
                    transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute inset-0 flex flex-col overflow-hidden rounded-3xl bg-white"
                  >
                    <button type="button" onClick={() => onOpen(current)} className="text-left">
                      <div className="relative h-36 overflow-hidden">
                        <HeroCover startup={current} />
                      </div>
                    </button>
                    <div className="flex flex-1 flex-col p-5">
                      <div className="relative z-10 -mt-12 flex items-end justify-between">
                        <Logo name={current.name} sector={current.sector} size={52} />
                        <span className="rounded-full bg-brand-700 px-3 py-1.5 text-xs font-semibold text-white shadow-lg">Halal {halalScore(current)}</span>
                      </div>
                      <p className="mt-3 text-xl font-semibold text-ink">{current.name}</p>
                      <p className="mt-1 line-clamp-2 text-sm text-smoke-300">{current.tagline}</p>
                      <div className="mt-3 flex gap-1.5">
                        {current.sdgs.map((g) => (
                          <SdgBadge key={g} id={g} />
                        ))}
                      </div>
                      <div className="mt-auto flex gap-2 pt-4">
                        <button type="button" onClick={() => connect(current)} className="btn-primary flex-1 rounded-full py-2.5 text-sm font-semibold">
                          Connect now
                        </button>
                        <button type="button" onClick={() => onOpen(current)} className="btn-ghost rounded-full px-4 py-2.5 text-sm font-medium">
                          <Eye size={15} />
                          <span className="sr-only">Quick view</span>
                        </button>
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>
              )}
            </div>
          </div>

          {/* floating chips */}
          <motion.div
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
            className="frost-card absolute -bottom-8 -left-6 hidden w-44 rounded-2xl p-4 sm:block lg:-left-14"
          >
            <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-smoke-500">Impact tracker</p>
            <p className="mt-2 font-numeric text-3xl font-light text-ink">105+</p>
            <p className="text-xs text-smoke-300">homes delivered by one listing alone</p>
          </motion.div>
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
            className="frost-card absolute -right-4 -top-8 hidden items-center gap-3 rounded-2xl p-3 pr-5 sm:flex lg:-right-10"
          >
            <Ring value={98} size={48} stroke={5} color="#b8992f" label="98" />
            <div>
              <p className="text-xs font-semibold text-ink">Shariah checked</p>
              <p className="text-[11px] text-smoke-300">real ratios, not a badge</p>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}

function HeroCover({ startup }: { startup: Startup }) {
  return (
    <StartupCover sector={startup.sector} name={startup.name} className="pointer-events-none h-full w-full">
      <span className="absolute left-4 top-4 rounded-full bg-white/25 px-2.5 py-1 text-[11px] text-white backdrop-blur">{startup.sector}</span>
    </StartupCover>
  )
}

/* ------------------------------------------------------------------ */

function StandFor() {
  const items = [
    { icon: ShieldCheck, title: 'Halal, checked — not assumed.', body: 'We look at the actual numbers: where revenue comes from, how much interest-bearing debt there is, what needs purifying. Then our Shariah Board signs off.' },
    { icon: Sparkles, title: 'Impact you can actually see.', body: 'Every startup shows which UN SDGs it moves and real impact numbers — jobs, families, tonnes of food, litres of water.' },
    { icon: MapPin, title: 'Local first, always.', body: 'Qatari founders, family businesses and student-built startups. Money that stays close to home and helps people you know.' },
    { icon: Handshake, title: 'No middlemen. No money held.', body: 'You connect straight with founders and talk it through yourselves. We never touch your money — we just make the introduction.' },
  ]
  return (
    <section className="relative py-20">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <Reveal className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-gold-600">What we stand for</p>
          <h2 className="mt-3 text-4xl font-light text-ink lg:text-5xl">
            Investing that matches your <b className="font-semibold text-brand-800">values</b>, not just your wallet.
          </h2>
        </Reveal>
        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {items.map((it, k) => (
            <Reveal key={it.title} delay={k * 0.06}>
              <div className="frost-card glow-hover h-full rounded-3xl p-6">
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-brand-100 text-brand-700">
                  <it.icon size={20} />
                </span>
                <h3 className="mt-5 text-lg font-semibold leading-snug text-ink">{it.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-smoke-300">{it.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */

interface ExploreProps {
  startups: Startup[] | null
  onOpen: (s: Startup) => void
  maqasid: MaqasidKey | null
  setMaqasid: (k: MaqasidKey | null) => void
  ref: React.Ref<HTMLElement>
}

function Explore({ startups, onOpen, maqasid, setMaqasid, ref }: ExploreProps) {
  const { profile } = useAuth()
  const { saved, toggle, canSave } = useSaved()
  const prefs = profile?.role === 'investor' ? profile.preferences : undefined
  const [sdgs, setSdgs] = useState<number[]>([])
  const [shariah, setShariah] = useState<ShariahFilter>('all')
  const [query, setQuery] = useState('')
  const [showAll, setShowAll] = useState(false)
  const [filtersOpen, setFiltersOpen] = useState(false)

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    return (startups ?? [])
      .filter((s) => !q || `${s.name} ${s.tagline} ${s.sector}`.toLowerCase().includes(q))
      .filter((s) => !sdgs.length || sdgs.some((g) => s.sdgs.includes(g)))
      .filter((s) => !maqasid || s.maqasid[maqasid] >= 70)
      .filter((s) =>
        shariah === 'certified'
          ? s.shariah.status === 'certified'
          : shariah === 'compliant'
            ? s.shariah.status === 'certified' || s.shariah.status === 'compliant_purify'
            : true,
      )
      .sort((a, b) =>
        prefs
          ? matchStartup(b, prefs).score - matchStartup(a, prefs).score
          : maqasid
            ? b.maqasid[maqasid] - a.maqasid[maqasid]
            : Number(!!b.featured) - Number(!!a.featured) || halalScore(b) - halalScore(a),
      )
  }, [startups, query, sdgs, maqasid, shariah, prefs])

  const active = sdgs.length + (maqasid ? 1 : 0) + (shariah !== 'all' ? 1 : 0)
  const visible = showAll ? results : results.slice(0, 6)
  const reset = () => {
    setSdgs([])
    setMaqasid(null)
    setShariah('all')
    setQuery('')
  }

  const filters = (
    <div className="space-y-7">
      <div>
        <p className="text-sm font-semibold text-ink">Pick the goals you care about</p>
        <p className="mt-0.5 text-xs text-smoke-300">UN Sustainable Development Goals</p>
        <div className="mt-3 grid grid-cols-6 gap-1.5">
          {SDGS.map((g) => {
            const on = sdgs.includes(g.id)
            return (
              <button
                key={g.id}
                type="button"
                title={g.name}
                aria-label={`SDG ${g.id}: ${g.name}`}
                aria-pressed={on}
                onClick={() => setSdgs((cur) => (on ? cur.filter((x) => x !== g.id) : [...cur, g.id]))}
                className={`grid aspect-square place-items-center rounded-lg text-xs font-bold text-white transition ${
                  on ? 'scale-110 ring-2 ring-brand-700 ring-offset-2' : sdgs.length ? 'opacity-35 hover:opacity-90' : 'hover:scale-105'
                }`}
                style={{ background: g.color }}
              >
                {g.id}
              </button>
            )
          })}
        </div>
        {sdgs.length > 0 && <p className="mt-2 text-xs text-brand-700">{sdgs.map((g) => SDGS[g - 1].name).join(' · ')}</p>}
      </div>

      <div>
        <p className="text-sm font-semibold text-ink">How strict on halal?</p>
        <div className="mt-3 space-y-1.5">
          {(
            [
              ['all', 'Show all screened', 'Including ones still under review'],
              ['compliant', 'Shariah compliant', 'Small purification allowed'],
              ['certified', '100% certified only', 'Nothing to purify'],
            ] as const
          ).map(([k, t, d]) => (
            <button
              key={k}
              type="button"
              onClick={() => setShariah(k)}
              aria-pressed={shariah === k}
              className={`flex w-full items-center gap-3 rounded-xl border px-3 py-2 text-left transition ${
                shariah === k ? 'border-brand-600 bg-brand-50' : 'border-transparent bg-white/60 hover:bg-white'
              }`}
            >
              <span className={`h-3.5 w-3.5 shrink-0 rounded-full border-2 ${shariah === k ? 'border-brand-700 bg-brand-700' : 'border-brand-900/25'}`} />
              <span>
                <span className="block text-sm text-ink">{t}</span>
                <span className="block text-[11px] text-smoke-500">{d}</span>
              </span>
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="text-sm font-semibold text-ink">Which Maqasid?</p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {MAQASID.map((m) => (
            <button key={m.key} type="button" className="chip !py-1.5" data-active={maqasid === m.key} onClick={() => setMaqasid(maqasid === m.key ? null : m.key)}>
              {m.name.replace('Hifz al-', '')} <span className="opacity-60">· {m.short}</span>
            </button>
          ))}
        </div>
      </div>

      {active > 0 && (
        <button type="button" onClick={reset} className="inline-flex items-center gap-1 text-sm font-medium text-brand-700 hover:underline">
          <X size={14} /> Reset filters
        </button>
      )}
    </div>
  )

  return (
    <section id="explore" ref={ref} className="relative scroll-mt-20 border-y border-white/70 bg-white/30 py-20 backdrop-blur-[2px]">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-gold-600">Live on TharwaQa</p>
            <h2 className="mt-3 text-4xl font-light text-ink lg:text-5xl">
              Startups you can <b className="font-semibold text-brand-800">connect with today</b>
            </h2>
            <p className="mt-3 max-w-2xl text-smoke-300">
              Tap any startup for the full story — what they do, why it’s halal, what impact it makes — then hit <b className="text-ink">Connect now</b>.
            </p>
          </div>
          <Link to="/opportunities" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:underline">
            Open the full directory <ArrowRight size={15} />
          </Link>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-[290px_1fr]">
          {/* Side panel: filters + register */}
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <button
              type="button"
              onClick={() => setFiltersOpen((v) => !v)}
              className="btn-ghost flex w-full items-center justify-between rounded-2xl px-4 py-3 text-sm font-medium lg:hidden"
              aria-expanded={filtersOpen}
            >
              <span className="inline-flex items-center gap-2">
                <SlidersHorizontal size={16} /> Filter by values
              </span>
              {active > 0 && <span className="rounded-full bg-brand-700 px-2 text-xs text-white">{active}</span>}
            </button>
            <div className={`frost-card mt-3 rounded-3xl p-5 lg:mt-0 lg:block ${filtersOpen ? 'block' : 'hidden'}`}>{filters}</div>

            {!profile && (
              <div className="mt-5 hidden overflow-hidden rounded-3xl p-5 text-white lg:block" style={{ background: 'linear-gradient(150deg,#14214a,#2d4785 60%,#9db2e6)' }}>
                <p className="text-lg font-light leading-snug">
                  Get your own <b className="font-semibold">match score</b> on every startup.
                </p>
                <p className="mt-2 text-xs text-white/75">Tell us your madhhab, Maqasid and SDGs — takes 3 minutes.</p>
                <Link to="/signup" className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-semibold text-brand-800">
                  Register <ArrowRight size={14} />
                </Link>
              </div>
            )}
          </aside>

          <div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <label className="relative sm:w-80">
                <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-smoke-500" />
                <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search startups" className="field !rounded-full !py-2.5 pl-10" />
              </label>
              <p className="text-sm text-smoke-300">
                {startups ? (
                  <>
                    <b className="text-ink">{results.length}</b> {results.length === 1 ? 'startup' : 'startups'} match
                    {prefs ? ' · sorted by your match' : ''}
                  </>
                ) : (
                  'Loading…'
                )}
              </p>
            </div>

            {maqasid && (
              <div className="mt-4 rounded-2xl bg-brand-50 px-4 py-3 text-sm text-brand-800">
                <b>{maqasidByKey[maqasid].name}:</b> {maqasidVibes[maqasid]}
              </div>
            )}

            <div className="mt-5">
              {!startups ? (
                <div className="grid place-items-center py-24 text-brand-700">
                  <Spinner className="h-6 w-6" />
                </div>
              ) : results.length === 0 ? (
                <div className="frost-card rounded-3xl p-10 text-center">
                  <p className="font-semibold text-ink">Nothing matches all of that (yet).</p>
                  <p className="mt-1 text-sm text-smoke-300">Try fewer filters — new startups are added every week.</p>
                  <button type="button" onClick={reset} className="btn-ghost mt-4 rounded-full px-5 py-2 text-sm font-medium">
                    Reset filters
                  </button>
                </div>
              ) : (
                <motion.div layout className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  <AnimatePresence mode="popLayout">
                    {visible.map((s) => (
                      <motion.div
                        key={s.id}
                        layout
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.3 }}
                      >
                        <StartupCard
                          startup={s}
                          match={prefs ? matchStartup(s, prefs) : undefined}
                          onOpen={() => onOpen(s)}
                          saved={saved.includes(s.id)}
                          onToggleSave={canSave && profile?.role === 'investor' ? () => toggle(s.id) : undefined}
                        />
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </motion.div>
              )}
            </div>

            {results.length > 6 && (
              <div className="mt-8 text-center">
                <button type="button" onClick={() => setShowAll((v) => !v)} className="btn-ghost rounded-full px-6 py-3 text-sm font-semibold">
                  {showAll ? 'Show fewer' : `Show all ${results.length} startups`}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */

function MaqasidBand({ startups, onPick }: { startups: Startup[] | null; onPick: (k: MaqasidKey) => void }) {
  return (
    <section className="py-20">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <Reveal className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-gold-600">The five Maqasid</p>
          <h2 className="mt-3 text-4xl font-light text-ink lg:text-5xl">
            Choose according to <b className="font-semibold text-brand-800">Maqasid al-Shariah</b>
          </h2>
          <p className="mt-3 text-smoke-300">
            The higher goals of Islamic law — protecting faith, life, mind, family and wealth. Every startup is scored on all five. Tap one to see who fits.
          </p>
        </Reveal>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {MAQASID.map((m, k) => {
            const count = (startups ?? []).filter((s) => s.maqasid[m.key] >= 70).length
            return (
              <Reveal key={m.key} delay={k * 0.05}>
                <button
                  type="button"
                  onClick={() => onPick(m.key)}
                  className="group relative flex h-72 w-full flex-col justify-end overflow-hidden rounded-3xl p-5 text-left transition hover:-translate-y-1"
                  style={{ background: 'linear-gradient(170deg, #2b3247 0%, #4b5068 45%, #9aa0b0 135%)' }}
                >
                  <span dir="rtl" className="absolute right-5 top-4 text-2xl text-white/20">
                    {m.arabic}
                  </span>
                  <span className="text-2xl font-light leading-tight text-white">{m.name}</span>
                  <span className="mt-1 text-xs text-[#e8d696]">{m.label}</span>
                  <span className="mt-3 text-sm leading-snug text-white/75">{maqasidVibes[m.key]}</span>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-white">
                    {count} startups <ArrowRight size={13} className="transition-transform group-hover:translate-x-1" />
                  </span>
                </button>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */

function HowItWorks() {
  const paths = [
    {
      who: 'For investors & students',
      icon: GraduationCap,
      gold: false,
      steps: [
        ['Register in 3 minutes', 'Tell us your madhhab, how strict you want halal to be, and the SDGs and Maqasid you care about.'],
        ['Explore your matches', 'Every startup gets a personal match score and a plain-English “why it’s halal”.'],
        ['Hit Connect now', 'We share contact details both ways. Chat, ask questions, do your homework — directly with founders.'],
      ],
      cta: ['/signup?role=investor', 'Start exploring'],
    },
    {
      who: 'For founders & SMEs',
      icon: Rocket,
      gold: true,
      steps: [
        ['Create your listing', 'Share what you do, your revenue mix and the impact you make. Save drafts any time.'],
        ['Get Shariah-checked', 'Our team and Shariah Board review your numbers and publish you with a halal score.'],
        ['Meet aligned investors', 'People who already share your values reach out — straight to your dashboard.'],
      ],
      cta: ['/signup?role=startup', 'List your startup'],
    },
  ] as const
  return (
    <section className="border-y border-white/70 bg-white/30 py-20">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <Reveal className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-gold-600">How it works</p>
          <h2 className="mt-3 text-4xl font-light text-ink lg:text-5xl">
            Three steps. <b className="font-semibold text-brand-800">Zero jargon.</b>
          </h2>
        </Reveal>
        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          {paths.map((p) => (
            <Reveal key={p.who}>
              <div className="frost-card h-full rounded-[2rem] p-7">
                <div className="flex items-center gap-3">
                  <span className={`grid h-11 w-11 place-items-center rounded-2xl text-white ${p.gold ? 'btn-gold' : 'btn-primary'}`}>
                    <p.icon size={20} />
                  </span>
                  <p className="text-xl font-semibold text-ink">{p.who}</p>
                </div>
                <ol className="mt-6 space-y-5">
                  {p.steps.map(([t, d], k) => (
                    <li key={t} className="flex gap-4">
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand-100 font-numeric text-sm font-semibold text-brand-700">{k + 1}</span>
                      <div>
                        <p className="font-semibold text-ink">{t}</p>
                        <p className="mt-0.5 text-sm leading-relaxed text-smoke-300">{d}</p>
                      </div>
                    </li>
                  ))}
                </ol>
                <Link to={p.cta[0]} className={`${p.gold ? 'btn-gold' : 'btn-primary'} mt-7 inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold`}>
                  {p.cta[1]} <ArrowRight size={15} />
                </Link>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */

function HalalCheck() {
  const checks = [
    { v: 95, label: 'Halal revenue', rule: 'At least 95% of income from permissible activity', color: '#2d4785' },
    { v: 30, label: 'Interest-bearing debt', rule: 'Must stay under 30% of total assets', color: '#b8992f' },
    { v: 30, label: 'Interest-bearing cash', rule: 'Must stay under 30% of total assets', color: '#b8992f' },
  ]
  return (
    <section className="py-20">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 lg:grid-cols-2 lg:px-10">
        <Reveal>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-gold-600">How we check halal</p>
          <h2 className="mt-3 text-4xl font-light text-ink lg:text-5xl">
            Halal is a <b className="font-semibold text-brand-800">ratio</b>, not a sticker.
          </h2>
          <p className="mt-4 leading-relaxed text-smoke-300">
            Every startup is measured against AAOIFI-style thresholds, then reviewed by our Shariah Board. If a tiny slice of income
            isn’t clean, we tell you exactly how much to purify. No black boxes.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/sharia" className="btn-ghost inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium">
              <BadgeCheck size={16} /> Our Shariah framework
            </Link>
          </div>
        </Reveal>
        <Reveal delay={0.1}>
          <div className="frost-card grid gap-6 rounded-[2rem] p-7 sm:grid-cols-3">
            {checks.map((c) => (
              <div key={c.label} className="text-center">
                <div className="flex justify-center">
                  <Ring value={c.v} size={96} stroke={9} color={c.color} label={`${c.v}%`} />
                </div>
                <p className="mt-3 text-sm font-semibold text-ink">{c.label}</p>
                <p className="mt-1 text-xs leading-snug text-smoke-300">{c.rule}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */

function FinalCta() {
  return (
    <section className="px-6 pb-24 lg:px-10">
      <Reveal>
        <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[2.5rem] p-10 text-white lg:p-16" style={{ background: 'linear-gradient(135deg,#14214a,#2d4785 55%,#9db2e6)' }}>
          <div className="pointer-events-none absolute -right-20 -top-20 h-80 w-80 rounded-full bg-[#e8d696]/30 blur-3xl" />
          <div className="relative grid items-center gap-10 lg:grid-cols-[1.3fr_1fr]">
            <div>
              <h2 className="text-4xl font-light text-white lg:text-5xl">
                Your money, your values, <b className="font-semibold">your call.</b>
              </h2>
              <p className="mt-4 max-w-lg text-white/80">
                Whether you’re a student curious about halal investing or an investor looking for real local impact — start by exploring.
                You’ll never be pushed, and we’ll never hold your money.
              </p>
            </div>
            <div className="grid gap-3">
              <Link to="/signup?role=investor" className="flex items-center justify-between rounded-2xl bg-white px-6 py-4 text-brand-800 shadow-lg transition hover:scale-[1.02]">
                <span className="flex items-center gap-3 font-semibold">
                  <HandCoins size={20} /> I want to invest
                </span>
                <ArrowRight size={18} />
              </Link>
              <Link to="/signup?role=startup" className="flex items-center justify-between rounded-2xl bg-white/15 px-6 py-4 font-semibold text-white ring-1 ring-white/30 backdrop-blur transition hover:bg-white/25">
                <span className="flex items-center gap-3">
                  <Rocket size={20} /> I have a startup
                </span>
                <ArrowRight size={18} />
              </Link>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  )
}
