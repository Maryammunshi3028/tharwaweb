import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import {
  ArrowLeft,
  Bookmark,
  Check,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileCheck2,
  Globe2,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
  X,
} from 'lucide-react'
import { api } from '../lib/api'
import { useAuth } from '../context/AuthContext'
import { useSaved } from '../lib/hooks'
import { startupSeo, useSeo } from '../seo/seo'
import { halalScore, matchStartup, THRESHOLDS } from '../lib/matching'
import {
  CONTRACTS,
  EXPERIENCE,
  HORIZONS,
  INTEREST_STEPS,
  LISTING_STATUS,
  MAQASID,
  RISK_LEVELS,
  SHARIAH_STATUS,
  TICKET_RANGES,
  sdgById,
} from '../lib/taxonomy'
import type { Interest, Startup, StartupContact } from '../lib/types'
import { Logo, MaqasidBars, Pill, Ring, SdgBadge, Spinner, SplitTitle, StartupCover, iconForSector } from '../components/platform/ui'

export default function OpportunityDetail() {
  const { slug = '' } = useParams()
  const { profile, session } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const { saved, toggle } = useSaved()
  const [startup, setStartup] = useState<Startup | null | undefined>(undefined)
  const [interest, setInterest] = useState<Interest | null>(null)
  const [activeCount, setActiveCount] = useState(0)
  const [contact, setContact] = useState<StartupContact | null>(null)
  const [eoiOpen, setEoiOpen] = useState(false)
  const [params, setParams] = useSearchParams()
  const wantsConnect = params.get('connect') === '1'
  useSeo(startup ? startupSeo(startup) : null)

  useEffect(() => {
    let alive = true
    setStartup(undefined)
    api.getStartupBySlug(slug).then((s) => alive && setStartup(s))
    return () => {
      alive = false
    }
  }, [slug, session])

  useEffect(() => {
    if (!startup || !profile) return
    if (profile.role === 'investor') {
      api.listMyInterests(profile.id).then((list) => {
        const existing = list.find((i) => i.startupId === startup.id) ?? null
        setInterest(existing)
        setActiveCount(list.filter((i) => i.status !== 'completed' && i.status !== 'closed').length)
        // Arrived via "Connect now": open the interest form straight away.
        if (wantsConnect && !existing) setEoiOpen(true)
        if (wantsConnect) setParams({}, { replace: true })
      })
    }
    api.getContact(startup.id).then(setContact).catch(() => setContact(null))
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startup, profile])

  if (startup === undefined)
    return (
      <div className="grid min-h-[70vh] place-items-center text-brand-700">
        <Spinner className="h-6 w-6" />
      </div>
    )

  if (!startup)
    return (
      <div className="mx-auto max-w-xl px-6 pt-44 pb-32 text-center">
        <SplitTitle light="Opportunity" bold="not found" className="text-3xl text-ink" />
        <p className="mt-4 text-smoke-300">This listing may have been removed or is still under review.</p>
        <Link to="/opportunities" className="btn-primary mt-8 inline-flex rounded-full px-6 py-3 text-sm font-semibold">
          Browse opportunities
        </Link>
      </div>
    )

  const s = startup
  const prefs = profile?.role === 'investor' ? profile.preferences : undefined
  const match = prefs ? matchStartup(s, prefs) : undefined
  const halal = halalScore(s)
  const status = SHARIAH_STATUS[s.shariah.status]
  const isOwner = !!profile && s.ownerId === profile.id
  const SectorIcon = iconForSector(s.sector)
  const limit = EXPERIENCE.find((e) => e.key === prefs?.experience)?.limit ?? 5
  const isSaved = saved.includes(s.id)

  return (
    <div className="pb-28">
      {/* Cover */}
      <StartupCover sector={s.sector} name={s.name} large className="pt-28 pb-24 lg:pt-32 lg:pb-28">
        <div className="relative mx-auto max-w-7xl px-6 lg:px-10">
          <Link to="/opportunities" className="inline-flex items-center gap-1.5 text-sm text-white/80 hover:text-white">
            <ArrowLeft size={16} /> All opportunities
          </Link>
          <div className="mt-8 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex items-start gap-5">
              <Logo name={s.name} sector={s.sector} size={72} />
              <div>
                <div className="flex flex-wrap gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-3 py-1 text-xs text-white backdrop-blur">
                    <SectorIcon size={12} /> {s.sector}
                  </span>
                  <span className="rounded-full bg-white/20 px-3 py-1 text-xs text-white backdrop-blur">{s.stage}</span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-3 py-1 text-xs text-white backdrop-blur">
                    <MapPin size={12} /> {s.city}, {s.country}
                  </span>
                </div>
                <h1 className="mt-3 text-4xl font-light text-white lg:text-5xl">{s.name}</h1>
                <p className="mt-2 max-w-2xl text-lg text-white/80">{s.tagline}</p>
              </div>
            </div>
          </div>
        </div>
      </StartupCover>

      <div className="relative mx-auto -mt-14 max-w-7xl px-6 lg:px-10">
        {/* key score pills, like the app's "Expected Return" capsule */}
        <div className="flex flex-wrap gap-3">
          <div className="btn-primary flex items-center gap-3 rounded-full py-2.5 pr-6 pl-2.5">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-white/20">
              <ShieldCheck size={18} />
            </span>
            <span>
              <span className="block text-[11px] text-white/80">Halal score</span>
              <span className="font-numeric text-xl font-semibold">{halal}/100</span>
            </span>
          </div>
          {match && (
            <div className="btn-gold flex items-center gap-3 rounded-full py-2.5 pr-6 pl-2.5">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-white/20">
                <Sparkles size={18} />
              </span>
              <span>
                <span className="block text-[11px] text-white/80">Your match</span>
                <span className="font-numeric text-xl font-semibold">{match.score}%</span>
              </span>
            </div>
          )}
          <div className="frost-card flex items-center gap-2 rounded-full px-5 py-2.5 text-sm">
            <Pill tone={status.tone}>{status.label}</Pill>
          </div>
        </div>

        {(isOwner || profile?.role === 'admin') && s.status !== 'published' && (
          <div className="mt-6 rounded-2xl border border-gold-500/30 bg-gold-100 px-5 py-4 text-sm text-gold-700">
            <strong>{isOwner ? 'Preview of your listing' : 'Admin preview'}</strong> — status: {LISTING_STATUS[s.status].label}. Investors will see this
            page once the TharwaQa team approves it.
          </div>
        )}

        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
          {/* Main column */}
          <div className="space-y-6">
            <Panel>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-xl font-medium text-ink">Description</h2>
                {s.shariah.status === 'certified' && (
                  <span className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700">
                    Shariah board verified <CheckCircle2 size={16} className="fill-emerald-600 text-white" />
                  </span>
                )}
              </div>
              <p className="mt-3 leading-relaxed text-smoke-300">{s.description}</p>
              <dl className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
                <Fact label="Founded" value={String(s.foundedYear)} />
                <Fact label="Team" value={`${s.teamSize} people`} />
                <Fact label="Risk" value={RISK_LEVELS.find((r) => r.key === s.risk)?.name ?? s.risk} />
                <Fact label="Horizon" value={HORIZONS.find((h) => h.key === s.horizon)?.description ?? s.horizon} />
              </dl>
              {s.website && (
                <a
                  href={s.website}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-brand-700 hover:underline"
                >
                  <Globe2 size={15} /> Website <ExternalLink size={13} />
                </a>
              )}
            </Panel>

            {s.whyInvest.length > 0 && (
              <Panel>
                <h2 className="text-xl font-medium text-ink">Why invest?</h2>
                <ul className="mt-5 space-y-5">
                  {s.whyInvest.map((w, i) => {
                    const Icon = [Users, TrendingUp, ShieldCheck][i % 3]
                    return (
                      <li key={w.title} className="flex gap-4">
                        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-100 text-brand-700">
                          <Icon size={20} />
                        </span>
                        <div>
                          <p className="font-semibold text-ink">{w.title}</p>
                          <p className="mt-0.5 text-sm leading-relaxed text-smoke-300">{w.body}</p>
                        </div>
                      </li>
                    )
                  })}
                </ul>
              </Panel>
            )}

            {(s.impacts.length > 0 || s.risks.length > 0) && (
              <div className="grid gap-6 sm:grid-cols-2">
                <Panel>
                  <Check className="text-emerald-600" size={26} />
                  <h3 className="mt-2 text-lg font-medium text-ink">Impacts</h3>
                  <ul className="mt-3 space-y-1.5 text-sm text-smoke-300">
                    {s.impacts.map((x) => (
                      <li key={x}>• {x}</li>
                    ))}
                  </ul>
                </Panel>
                <Panel>
                  <X className="text-rose-600" size={26} />
                  <h3 className="mt-2 text-lg font-medium text-ink">Risks</h3>
                  <ul className="mt-3 space-y-1.5 text-sm text-smoke-300">
                    {s.risks.map((x) => (
                      <li key={x}>• {x}</li>
                    ))}
                  </ul>
                </Panel>
              </div>
            )}

            {s.impactMetrics.length > 0 && (
              <Panel>
                <SplitTitle as="h2" light="Impact" bold="Tracker" className="text-xl text-ink" />
                <div className="mt-5 grid gap-4 sm:grid-cols-3">
                  {s.impactMetrics.map((m) => (
                    <div key={m.label} className="rounded-2xl bg-gradient-to-br from-brand-50 to-gold-100/60 p-5">
                      <p className="font-numeric text-3xl font-light text-ink">{m.value}</p>
                      <p className="mt-1 text-sm text-smoke-300">{m.label}</p>
                    </div>
                  ))}
                </div>
              </Panel>
            )}

            {/* Shariah screening */}
            <Panel>
              <SplitTitle as="h2" light="Shariah" bold="Screening" className="text-xl text-ink" />
              <p className="mt-2 text-sm text-smoke-300">
                Measured against AAOIFI-style thresholds, then reviewed by the TharwaQa Shariah Board.
              </p>
              <div className="mt-6 grid grid-cols-2 gap-6 sm:grid-cols-4">
                <Gauge value={s.shariah.halalRevenuePct} label="Halal revenue" note={`min ${THRESHOLDS.minHalalRevenue}%`} ok={s.shariah.halalRevenuePct >= THRESHOLDS.minHalalRevenue} />
                <Gauge value={s.shariah.debtRatioPct} label="Interest-bearing debt" note={`max ${THRESHOLDS.maxDebtRatio}%`} ok={s.shariah.debtRatioPct <= THRESHOLDS.maxDebtRatio} scale={THRESHOLDS.maxDebtRatio} gold />
                <Gauge value={s.shariah.interestAssetsPct} label="Interest-bearing assets" note={`max ${THRESHOLDS.maxInterestAssets}%`} ok={s.shariah.interestAssetsPct <= THRESHOLDS.maxInterestAssets} scale={THRESHOLDS.maxInterestAssets} gold />
                <Gauge value={s.shariah.purificationPct} label="Purification" note={s.shariah.purificationPct ? 'of returns to donate' : 'nothing to purify'} ok scale={5} gold />
              </div>
              {s.shariah.notes && (
                <p className="mt-6 rounded-2xl bg-brand-50 p-4 text-sm leading-relaxed text-smoke-100">{s.shariah.notes}</p>
              )}
              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-smoke-300">
                <span className="inline-flex items-center gap-1.5">
                  <FileCheck2 size={14} /> {s.shariah.reviewedBy ?? 'Awaiting Shariah Board review'}
                </span>
                {s.shariah.reviewedAt && (
                  <span className="inline-flex items-center gap-1.5">
                    <Clock size={14} /> Reviewed {new Date(s.shariah.reviewedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </span>
                )}
              </div>
            </Panel>

            <div className="grid gap-6 lg:grid-cols-2">
              <Panel>
                <h2 className="text-xl font-medium text-ink">Maqasid alignment</h2>
                <p className="mt-1 text-sm text-smoke-300">How strongly this business serves each higher objective.</p>
                <div className="mt-5">
                  <MaqasidBars values={s.maqasid} highlight={prefs?.maqasid ?? []} />
                </div>
              </Panel>
              <Panel>
                <h2 className="text-xl font-medium text-ink">SDG contribution</h2>
                <p className="mt-1 text-sm text-smoke-300">UN Sustainable Development Goals this business advances.</p>
                <ul className="mt-5 space-y-3">
                  {s.sdgs.map((g) => (
                    <li key={g} className="flex items-center gap-3">
                      <SdgBadge id={g} size="md" />
                      <span className="text-sm text-ink">
                        Goal {g}: {sdgById[g]?.name}
                      </span>
                    </li>
                  ))}
                </ul>
              </Panel>
            </div>

            <Panel>
              <h2 className="text-xl font-medium text-ink">Contract structures offered</h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {s.contracts.map((c) => {
                  const info = CONTRACTS.find((x) => x.key === c)
                  return (
                    <div key={c} className="rounded-2xl border border-brand-900/8 bg-white/60 p-4">
                      <p className="font-semibold text-brand-800">{info?.name ?? c}</p>
                      <p className="mt-1 text-sm leading-relaxed text-smoke-300">{info?.summary}</p>
                    </div>
                  )
                })}
              </div>
            </Panel>

            {s.founders.length > 0 && (
              <Panel>
                <h2 className="text-xl font-medium text-ink">Founders</h2>
                <div className="mt-4 flex flex-wrap gap-4">
                  {s.founders.map((f) => (
                    <div key={f.name} className="flex items-center gap-3 rounded-2xl bg-white/60 px-4 py-3">
                      <span className="grid h-10 w-10 place-items-center rounded-full bg-brand-100 text-sm font-semibold text-brand-700">
                        {f.name
                          .replace(/^Dr\.\s*/, '')
                          .split(' ')
                          .map((w) => w[0])
                          .slice(0, 2)
                          .join('')}
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-ink">{f.name}</p>
                        <p className="text-xs text-smoke-300">{f.role}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </Panel>
            )}
          </div>

          {/* Sidebar */}
          <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
            <Panel>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-smoke-500">Seeking</p>
              <p className="mt-1 text-2xl font-light text-ink">{s.fundingSought}</p>
              <p className="mt-2 text-sm leading-relaxed text-smoke-300">{s.useOfFunds}</p>

              {match && (
                <div className="mt-5 rounded-2xl bg-brand-50 p-4">
                  <div className="flex items-center gap-3">
                    <Ring value={match.score} size={54} stroke={6} label={`${match.score}`} />
                    <p className="text-sm font-semibold text-ink">Why this matches you</p>
                  </div>
                  <ul className="mt-3 space-y-1.5 text-xs text-smoke-100">
                    {match.reasons.map((r) => (
                      <li key={r} className="flex gap-1.5">
                        <Check size={14} className="mt-px shrink-0 text-emerald-600" /> {r}
                      </li>
                    ))}
                    {match.cautions.map((r) => (
                      <li key={r} className="flex gap-1.5 text-gold-700">
                        <span className="mt-px shrink-0">!</span> {r}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="mt-6 space-y-3">
                {!session ? (
                  <>
                    <Link
                      to={`/login?next=${encodeURIComponent(location.pathname)}`}
                      className="btn-primary flex w-full items-center justify-center rounded-full px-5 py-3.5 text-sm font-semibold"
                    >
                      Sign in to express interest
                    </Link>
                    <p className="text-center text-xs text-smoke-300">
                      New here?{' '}
                      <Link to="/signup?role=investor" className="font-medium text-brand-700 hover:underline">
                        Create an investor profile
                      </Link>
                    </p>
                  </>
                ) : profile?.role === 'investor' ? (
                  interest ? (
                    <InterestStatusCard interest={interest} />
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => setEoiOpen(true)}
                        disabled={activeCount >= limit}
                        className="btn-primary flex w-full items-center justify-center rounded-full px-5 py-3.5 text-sm font-semibold"
                      >
                        Express interest
                      </button>
                      <p className="text-center text-xs text-smoke-300">
                        {activeCount >= limit
                          ? `You have ${activeCount} active interests — the limit for your profile is ${limit}. Close or complete one first.`
                          : `${activeCount} of ${limit} active interests used this cycle.`}
                      </p>
                    </>
                  )
                ) : (
                  <p className="rounded-2xl bg-white/60 p-4 text-sm text-smoke-300">
                    {isOwner ? 'This is your listing.' : profile?.role === 'admin' ? 'You’re viewing as admin.' : 'Only investor accounts can express interest.'}
                  </p>
                )}

                {profile?.role === 'admin' && (
                  <Link to={`/admin/startups/${s.id}`} className="btn-gold flex w-full items-center justify-center rounded-full px-5 py-3 text-sm font-semibold">
                    Edit in admin
                  </Link>
                )}
                {profile?.role === 'investor' && (
                  <button
                    type="button"
                    onClick={() => toggle(s.id)}
                    className="btn-ghost flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-medium"
                  >
                    <Bookmark size={15} className={isSaved ? 'fill-brand-700' : ''} /> {isSaved ? 'Saved to watchlist' : 'Save to watchlist'}
                  </button>
                )}
              </div>
            </Panel>

            {contact && (
              <Panel>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-smoke-500">Founder contact</p>
                <p className="mt-2 font-semibold text-ink">{contact.contactName}</p>
                <a href={`mailto:${contact.email}`} className="mt-2 flex items-center gap-2 text-sm text-brand-700 hover:underline">
                  <Mail size={15} /> {contact.email}
                </a>
                {contact.phone && (
                  <a href={`tel:${contact.phone.replace(/\s/g, '')}`} className="mt-1.5 flex items-center gap-2 text-sm text-brand-700 hover:underline">
                    <Phone size={15} /> {contact.phone}
                  </a>
                )}
                {!isOwner && (
                  <p className="mt-3 text-xs leading-relaxed text-smoke-300">
                    Shared because you expressed interest. Negotiation, due diligence and any agreement happen directly
                    between you and the founders.
                  </p>
                )}
              </Panel>
            )}

            <div className="rounded-2xl border border-brand-900/8 bg-white/50 p-4 text-xs leading-relaxed text-smoke-300">
              TharwaQa is a non-custodial discovery platform. We don’t give personal financial advice, execute
              investments or hold funds. Expressing interest shares your name and contact details with this startup.
            </div>
          </aside>
        </div>
      </div>

      <AnimatePresence>
        {eoiOpen && profile && (
          <EoiModal
            startup={s}
            onClose={() => setEoiOpen(false)}
            onDone={async (created) => {
              setInterest(created)
              setActiveCount((n) => n + 1)
              setEoiOpen(false)
              setContact(await api.getContact(s.id))
            }}
            defaultRange={prefs?.ticketRange}
            onNeedProfile={() => navigate('/onboarding/investor')}
          />
        )}
      </AnimatePresence>

      {/* Maqasid reference strip */}
      <div className="mx-auto mt-16 max-w-7xl px-6 lg:px-10">
        <p className="text-center text-xs text-smoke-500">
          Maqasid scale: {MAQASID.map((m) => m.name).join(' · ')}
        </p>
      </div>
    </div>
  )
}

function Panel({ children }: { children: React.ReactNode }) {
  return <section className="frost-card rounded-3xl p-6 lg:p-7">{children}</section>
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-smoke-500">{label}</dt>
      <dd className="mt-0.5 text-sm font-medium text-ink">{value}</dd>
    </div>
  )
}

function Gauge({
  value,
  label,
  note,
  ok,
  scale = 100,
  gold = false,
}: {
  value: number
  label: string
  note: string
  ok: boolean
  scale?: number
  gold?: boolean
}) {
  return (
    <div className="flex flex-col items-center text-center">
      <Ring value={(value / scale) * 100} size={92} stroke={8} color={gold ? '#b8992f' : '#2d4785'} label={`${value}%`} />
      <p className="mt-3 text-sm font-medium text-ink">{label}</p>
      <p className={`text-xs ${ok ? 'text-smoke-300' : 'font-semibold text-rose-600'}`}>{ok ? note : `exceeds ${note}`}</p>
    </div>
  )
}

function InterestStatusCard({ interest }: { interest: Interest }) {
  const idx = INTEREST_STEPS.findIndex((s) => s.key === interest.status)
  return (
    <div className="rounded-2xl bg-emerald-50/70 p-4">
      <p className="flex items-center gap-2 text-sm font-semibold text-emerald-800">
        <CheckCircle2 size={16} /> Interest expressed
      </p>
      <ol className="mt-3 space-y-2">
        {INTEREST_STEPS.map((step, i) => (
          <li key={step.key} className="flex items-center gap-2 text-xs">
            <span
              className={`grid h-5 w-5 place-items-center rounded-full text-[10px] ${
                i <= idx ? 'bg-brand-700 text-white' : 'bg-white text-smoke-500 ring-1 ring-brand-900/10'
              }`}
            >
              {i < idx || (i === idx && step.key === 'completed') ? <Check size={11} /> : i + 1}
            </span>
            <span className={i <= idx ? 'font-medium text-ink' : 'text-smoke-300'}>{step.label}</span>
          </li>
        ))}
      </ol>
      <Link to="/dashboard/interests" className="mt-4 inline-block text-xs font-medium text-brand-700 hover:underline">
        Track in your dashboard →
      </Link>
    </div>
  )
}

function EoiModal({
  startup,
  onClose,
  onDone,
  defaultRange,
  onNeedProfile,
}: {
  startup: Startup
  onClose: () => void
  onDone: (i: Interest) => void
  defaultRange?: string
  onNeedProfile: () => void
}) {
  const { profile } = useAuth()
  const [range, setRange] = useState(defaultRange ?? TICKET_RANGES[1])
  const [message, setMessage] = useState('')
  const [agree, setAgree] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!profile) return
    if (!profile.onboarded) return onNeedProfile()
    setBusy(true)
    setError(null)
    try {
      const created = await api.createInterest(profile, { startupId: startup.id, intendedRange: range, message: message.trim() })
      onDone(created)
    } catch (err) {
      setError((err as Error).message)
      setBusy(false)
    }
  }

  return (
    <motion.div
      className="fixed inset-0 z-[90] grid place-items-center bg-brand-950/30 p-4 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.form
        onSubmit={submit}
        onClick={(e) => e.stopPropagation()}
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 16 }}
        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-lg rounded-3xl bg-gradient-to-br from-white to-brand-50 p-7 shadow-2xl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="eoi-title"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <SplitTitle as="h2" light="Express" bold="Interest" className="text-2xl text-ink" />
            <p className="mt-1 text-sm text-smoke-300">in {startup.name}</p>
          </div>
          <button type="button" onClick={onClose} className="grid h-9 w-9 place-items-center rounded-full bg-white text-smoke-300 shadow" aria-label="Close">
            <X size={16} />
          </button>
        </div>

        <div className="mt-6 space-y-4">
          <div>
            <label className="field-label" htmlFor="eoi-range">
              Amount you’re considering (indicative only)
            </label>
            <select id="eoi-range" value={range} onChange={(e) => setRange(e.target.value)} className="field">
              {TICKET_RANGES.map((r) => (
                <option key={r}>{r}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="field-label" htmlFor="eoi-msg">
              Message to the founders <span className="text-smoke-500">(optional)</span>
            </label>
            <textarea
              id="eoi-msg"
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Introduce yourself and what you’d like to learn more about."
              className="field resize-none"
              maxLength={800}
            />
          </div>
          <div className="rounded-2xl bg-white/70 p-4 text-xs leading-relaxed text-smoke-300">
            <p className="font-semibold text-ink">What happens next</p>
            <p className="mt-1">
              {startup.name} is notified and receives your name, email{profile?.phone ? ', phone' : ''} and message.
              You’ll see the founders’ contact details straight away. No money moves through TharwaQa — any
              investment is agreed directly between you.
            </p>
          </div>
          <label className="flex cursor-pointer items-start gap-2.5 text-sm text-smoke-100">
            <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5 h-4 w-4 accent-brand-700" required />
            I understand this is not financial advice and I’m responsible for my own due diligence.
          </label>
          {error && <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}
        </div>

        <button
          type="submit"
          disabled={!agree || busy}
          className="btn-primary mt-6 flex w-full items-center justify-center gap-2 rounded-full px-5 py-3.5 text-sm font-semibold"
        >
          {busy && <Spinner />} Confirm &amp; share my details
        </button>
      </motion.form>
    </motion.div>
  )
}
