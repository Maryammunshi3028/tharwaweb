import { useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { motion } from 'motion/react'
import { ArrowRight, Search, SlidersHorizontal, Sparkles, X } from 'lucide-react'
import GradientBlobs from '../components/GradientBlobs'
import Reveal from '../components/Reveal'
import StartupCard from '../components/platform/StartupCard'
import { EmptyState, SplitTitle, Spinner } from '../components/platform/ui'
import { useAuth } from '../context/AuthContext'
import { useDocumentTitle, usePublishedStartups, useSaved } from '../lib/hooks'
import { halalScore, matchStartup, passesTolerance } from '../lib/matching'
import { HALAL_TOLERANCE, MAQASID, maqasidByKey, RISK_LEVELS, SDGS, SECTORS } from '../lib/taxonomy'
import type { MaqasidKey, RiskLevel } from '../lib/types'

type ShariahFilter = 'all' | 'certified' | 'compliant'
type Sort = 'match' | 'halal' | 'newest' | 'name'

const shariahFilters: { key: ShariahFilter; label: string }[] = [
  { key: 'all', label: 'All screened' },
  { key: 'compliant', label: 'Compliant (incl. purify)' },
  { key: 'certified', label: '100% certified only' },
]

export default function Opportunities({ embedded = false }: { embedded?: boolean }) {
  useDocumentTitle('Opportunities')
  const { startups, error } = usePublishedStartups()
  const { profile } = useAuth()
  const { saved, toggle, canSave } = useSaved()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const prefs = profile?.role === 'investor' ? profile.preferences : undefined

  const [query, setQuery] = useState('')
  const [maqasid, setMaqasid] = useState<MaqasidKey | null>((params.get('maqasid') as MaqasidKey) || null)
  const [sdgs, setSdgs] = useState<number[]>(params.get('sdg') ? [Number(params.get('sdg'))] : [])
  const [sector, setSector] = useState<string | null>(params.get('sector'))
  const [shariah, setShariah] = useState<ShariahFilter>('all')
  const [risk, setRisk] = useState<RiskLevel | null>(null)
  const [useMyTolerance, setUseMyTolerance] = useState(true)
  const [sort, setSort] = useState<Sort>(prefs ? 'match' : 'halal')
  const [showFilters, setShowFilters] = useState(false)

  const syncParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  const results = useMemo(() => {
    if (!startups) return []
    const q = query.trim().toLowerCase()
    const list = startups
      .filter((s) => !q || `${s.name} ${s.tagline} ${s.sector} ${s.city}`.toLowerCase().includes(q))
      .filter((s) => !maqasid || s.maqasid[maqasid] >= 70)
      .filter((s) => !sdgs.length || sdgs.every((g) => s.sdgs.includes(g)))
      .filter((s) => !sector || s.sector === sector)
      .filter((s) => !risk || s.risk === risk)
      .filter((s) =>
        shariah === 'certified'
          ? s.shariah.status === 'certified'
          : shariah === 'compliant'
            ? s.shariah.status === 'certified' || s.shariah.status === 'compliant_purify'
            : true,
      )
      .filter((s) => !(prefs && useMyTolerance) || passesTolerance(s, prefs.halalTolerance))
      .map((s) => ({ startup: s, match: prefs ? matchStartup(s, prefs) : undefined }))

    return list.sort((a, b) => {
      if (sort === 'match' && a.match && b.match) return b.match.score - a.match.score
      if (sort === 'name') return a.startup.name.localeCompare(b.startup.name)
      if (sort === 'newest') return b.startup.createdAt.localeCompare(a.startup.createdAt)
      if (maqasid) return b.startup.maqasid[maqasid] - a.startup.maqasid[maqasid]
      return halalScore(b.startup) - halalScore(a.startup)
    })
  }, [startups, query, maqasid, sdgs, sector, risk, shariah, prefs, useMyTolerance, sort])

  const activeCount = [maqasid, sector, risk].filter(Boolean).length + sdgs.length + (shariah !== 'all' ? 1 : 0)

  const clearAll = () => {
    setMaqasid(null)
    setSdgs([])
    setSector(null)
    setRisk(null)
    setShariah('all')
    setQuery('')
    setParams(new URLSearchParams(), { replace: true })
  }

  const onToggleSave = (id: string) => async () => {
    if (!canSave) {
      navigate('/signup?role=investor')
      return
    }
    await toggle(id)
  }

  return (
    <>
      <section className={embedded ? 'relative pb-8' : 'relative overflow-hidden pt-32 pb-10 lg:pt-36'}>
        {!embedded && <div className="mesh-bg absolute inset-0 -z-20 opacity-80" />}
        {!embedded && <GradientBlobs variant="hero" />}
        <div className={embedded ? '' : 'mx-auto max-w-7xl px-6 lg:px-10'}>
          <Reveal className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-gold-300">
              Phase 1 · Discovery &amp; connection only
            </p>
            <SplitTitle light="Explore" bold="Opportunities" className={`mt-4 text-ink ${embedded ? 'text-3xl lg:text-4xl' : 'text-4xl lg:text-6xl'}`} />
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-smoke-300">
              Local startups and SMEs, each screened for Shariah compliance and scored against Maqasid
              al-Shariah and the UN Sustainable Development Goals. Find the ones that share your values,
              then express interest — we introduce you directly.
            </p>
          </Reveal>

          {/* Choose according to Maqasid — the dark tiles from the app */}
          <Reveal delay={0.1} className="mt-10">
            <p className="text-sm font-medium text-smoke-300">Choose according to Maqasid al-Shariah</p>
            <div className="scrollbar-none -mx-6 mt-3 flex gap-3 overflow-x-auto px-6 pb-2 lg:mx-0 lg:grid lg:grid-cols-5 lg:px-0">
              {MAQASID.map((m) => {
                const on = maqasid === m.key
                return (
                  <button
                    key={m.key}
                    type="button"
                    onClick={() => {
                      const next = on ? null : m.key
                      setMaqasid(next)
                      syncParam('maqasid', next)
                    }}
                    className={`relative h-40 w-44 shrink-0 overflow-hidden rounded-2xl p-4 text-left transition lg:w-auto ${
                      on ? 'ring-4 ring-gold-400/70' : 'hover:-translate-y-1'
                    }`}
                    style={{ background: 'linear-gradient(170deg, #2b3247 0%, #4b5068 45%, #9aa0b0 130%)' }}
                    aria-pressed={on}
                  >
                    <span dir="rtl" className="absolute right-4 top-3 font-display text-lg text-white/25">
                      {m.arabic}
                    </span>
                    <span className="absolute inset-x-4 bottom-4">
                      <span className="block text-xl font-light leading-tight text-white">{m.name}</span>
                      <span className="mt-1 block text-[11px] leading-snug text-white/70">{m.label}</span>
                    </span>
                    {on && (
                      <span className="absolute left-4 top-3 rounded-full bg-gold-400 px-2 py-0.5 text-[10px] font-semibold text-white">
                        Filtering
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          </Reveal>
        </div>
      </section>

      <section className={embedded ? 'relative' : 'relative pb-28'}>
        <div className={embedded ? '' : 'mx-auto max-w-7xl px-6 lg:px-10'}>
          {prefs ? (
            <div className="frost-card mb-6 flex flex-col gap-4 rounded-2xl p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-100 text-brand-700">
                  <Sparkles size={18} />
                </span>
                <div>
                  <p className="text-sm font-semibold text-ink">Personalised to your profile</p>
                  <p className="mt-0.5 text-sm text-smoke-300">
                    Focus: {prefs.maqasid.map((k) => maqasidByKey[k].name).join(', ') || 'all Maqasid'} ·{' '}
                    {HALAL_TOLERANCE.find((t) => t.key === prefs.halalTolerance)?.name}
                  </p>
                </div>
              </div>
              <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-smoke-100">
                <input
                  type="checkbox"
                  checked={useMyTolerance}
                  onChange={(e) => setUseMyTolerance(e.target.checked)}
                  className="h-4 w-4 accent-brand-700"
                />
                Only show what fits my halal tolerance
              </label>
            </div>
          ) : (
            <div className="frost-card mb-6 flex flex-col gap-4 rounded-2xl p-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-smoke-300">
                <span className="font-semibold text-ink">Get a personal match score.</span> Tell us your
                madhhab, Maqasid priorities, SDGs and halal tolerance — we’ll rank every opportunity for you.
              </p>
              <Link
                to="/signup?role=investor"
                className="btn-primary inline-flex shrink-0 items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold"
              >
                Create investor profile <ArrowRight size={15} />
              </Link>
            </div>
          )}

          {/* search + filter bar */}
          <div className="frost-card sticky top-20 z-30 rounded-2xl p-3">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
              <label className="relative flex-1">
                <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-smoke-500" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search startups, sectors or cities"
                  className="field !rounded-xl !py-2.5 pl-10"
                />
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={sector ?? ''}
                  onChange={(e) => {
                    setSector(e.target.value || null)
                    syncParam('sector', e.target.value || null)
                  }}
                  className="field !w-auto !rounded-xl !py-2.5"
                  aria-label="Sector"
                >
                  <option value="">All sectors</option>
                  {SECTORS.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value as Sort)}
                  className="field !w-auto !rounded-xl !py-2.5"
                  aria-label="Sort by"
                >
                  {prefs && <option value="match">Best match for me</option>}
                  <option value="halal">Highest halal score</option>
                  <option value="newest">Newest</option>
                  <option value="name">Name A–Z</option>
                </select>
                <button
                  type="button"
                  onClick={() => setShowFilters((v) => !v)}
                  className="btn-ghost inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium"
                  aria-expanded={showFilters}
                >
                  <SlidersHorizontal size={15} /> Filters
                  {activeCount > 0 && (
                    <span className="grid h-5 min-w-5 place-items-center rounded-full bg-brand-700 px-1 text-[11px] text-white">
                      {activeCount}
                    </span>
                  )}
                </button>
              </div>
            </div>

            <motion.div
              initial={false}
              animate={{ height: showFilters ? 'auto' : 0, opacity: showFilters ? 1 : 0 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="overflow-hidden"
              inert={!showFilters}
            >
              <div className="grid gap-5 px-1 pt-5 pb-2 lg:grid-cols-[2fr_1fr_1fr]">
                <div>
                  <p className="field-label">UN Sustainable Development Goals</p>
                  <div className="flex flex-wrap gap-1.5">
                    {SDGS.map((g) => {
                      const on = sdgs.includes(g.id)
                      return (
                        <button
                          key={g.id}
                          type="button"
                          title={g.name}
                          aria-pressed={on}
                          onClick={() => setSdgs((cur) => (on ? cur.filter((x) => x !== g.id) : [...cur, g.id]))}
                          className={`grid h-9 w-9 place-items-center rounded-lg text-xs font-bold text-white transition ${
                            on ? 'scale-110 ring-2 ring-offset-2 ring-brand-700' : sdgs.length ? 'opacity-35 hover:opacity-80' : ''
                          }`}
                          style={{ background: g.color }}
                        >
                          {g.id}
                        </button>
                      )
                    })}
                  </div>
                </div>
                <div>
                  <p className="field-label">Shariah screening</p>
                  <div className="flex flex-wrap gap-1.5">
                    {shariahFilters.map((f) => (
                      <button key={f.key} type="button" className="chip" data-active={shariah === f.key} onClick={() => setShariah(f.key)}>
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="field-label">Risk level</p>
                  <div className="flex flex-wrap gap-1.5">
                    {RISK_LEVELS.map((r) => (
                      <button
                        key={r.key}
                        type="button"
                        className="chip"
                        data-active={risk === r.key}
                        onClick={() => setRisk(risk === r.key ? null : r.key)}
                      >
                        {r.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          <div className="mt-6 flex items-center justify-between text-sm text-smoke-300">
            <p>
              {startups ? (
                <>
                  <span className="font-semibold text-ink">{results.length}</span> of {startups.length} opportunities
                </>
              ) : (
                'Loading…'
              )}
            </p>
            {activeCount > 0 && (
              <button type="button" onClick={clearAll} className="inline-flex items-center gap-1 text-brand-700 hover:underline">
                <X size={14} /> Clear filters
              </button>
            )}
          </div>

          <div className="mt-5">
            {error ? (
              <EmptyState icon={X} title="We couldn’t load opportunities">
                {error}
              </EmptyState>
            ) : !startups ? (
              <div className="grid place-items-center py-24 text-brand-700">
                <Spinner className="h-6 w-6" />
              </div>
            ) : results.length === 0 ? (
              <EmptyState icon={Search} title="No opportunities match these filters">
                Try removing a filter{prefs && useMyTolerance ? ', or turn off the halal-tolerance filter to see flagged listings' : ''}.
              </EmptyState>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {results.map(({ startup, match }, i) => (
                  <motion.div
                    key={startup.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45, delay: Math.min(i, 8) * 0.04, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <StartupCard
                      startup={startup}
                      match={match}
                      saved={saved.includes(startup.id)}
                      onToggleSave={profile?.role === 'startup' ? undefined : onToggleSave(startup.id)}
                    />
                  </motion.div>
                ))}
              </div>
            )}
          </div>

          <p className="mt-12 text-center text-xs leading-relaxed text-smoke-500">
            Listings are curated for information and discovery only. TharwaQa does not provide financial
            advice, execute investments or hold funds. All due diligence and agreements happen directly
            between you and the business.
          </p>
        </div>
      </section>
    </>
  )
}
