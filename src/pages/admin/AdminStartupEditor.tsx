import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, CheckCircle2, Eye, Plus, RotateCcw, Save, Star, Trash2, XCircle } from 'lucide-react'
import { api } from '../../lib/api'
import { useDocumentTitle } from '../../lib/hooks'
import { halalScore, THRESHOLDS } from '../../lib/matching'
import { CONTRACTS, HORIZONS, LISTING_STATUS, MAQASID, RISK_LEVELS, SDGS, SECTORS, SHARIAH_STATUS, STAGES } from '../../lib/taxonomy'
import type { ListingStatus, ShariahStatus, Startup, StartupContact } from '../../lib/types'
import StartupCard from '../../components/platform/StartupCard'
import { EmptyState, Pill, Ring, SdgBadge, SplitTitle, Spinner } from '../../components/platform/ui'

const BOARD = 'TharwaQa Shariah Board'
const today = () => new Date().toISOString().slice(0, 10)

function blank(): Startup {
  const now = new Date().toISOString()
  return {
    id: 'new',
    slug: '',
    ownerId: null,
    status: 'draft',
    name: '',
    tagline: '',
    description: '',
    sector: SECTORS[0],
    stage: 'Seed',
    foundedYear: new Date().getFullYear() - 1,
    city: 'Doha',
    country: 'Qatar',
    teamSize: 5,
    website: '',
    fundingSought: '',
    useOfFunds: '',
    contracts: [],
    maqasid: { din: 50, nafs: 50, aql: 50, nasl: 50, mal: 50 },
    sdgs: [],
    risk: 'medium',
    horizon: 'medium',
    shariah: { status: 'under_review', halalRevenuePct: 100, debtRatioPct: 0, interestAssetsPct: 0, purificationPct: 0, notes: '' },
    whyInvest: [{ title: '', body: '' }],
    impacts: [],
    risks: [],
    impactMetrics: [{ label: '', value: '' }],
    founders: [{ name: '', role: 'Founder & CEO' }],
    featured: false,
    adminNote: '',
    createdAt: now,
    updatedAt: now,
  }
}

/** What the figures alone suggest; the Shariah Board makes the final call. */
function suggestedVerdict(s: Startup): ShariahStatus {
  const sh = s.shariah
  if (sh.debtRatioPct > THRESHOLDS.maxDebtRatio || sh.interestAssetsPct > THRESHOLDS.maxInterestAssets) return 'non_compliant'
  if (sh.halalRevenuePct >= 100) return 'certified'
  if (sh.halalRevenuePct >= THRESHOLDS.minHalalRevenue) return 'compliant_purify'
  return 'non_compliant'
}

const toList = (t: string) =>
  t
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean)

export default function AdminStartupEditor() {
  const { id = 'new' } = useParams()
  const navigate = useNavigate()
  const isNew = id === 'new'
  const [s, setS] = useState<Startup | null>(isNew ? blank() : null)
  const [contact, setContact] = useState<Omit<StartupContact, 'startupId'>>({ contactName: '', email: '', phone: '' })
  const [impactsText, setImpactsText] = useState('')
  const [risksText, setRisksText] = useState('')
  const [notFound, setNotFound] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [flash, setFlash] = useState<string | null>(null)
  useDocumentTitle(isNew ? 'Add startup' : (s?.name ?? 'Edit startup'))

  useEffect(() => {
    if (isNew) return
    api.adminGetStartup(id).then((res) => {
      if (!res) return setNotFound(true)
      setS({ ...res.startup, adminNote: res.startup.adminNote ?? '' })
      setImpactsText(res.startup.impacts.join(', '))
      setRisksText(res.startup.risks.join(', '))
      if (res.contact) setContact({ contactName: res.contact.contactName, email: res.contact.email, phone: res.contact.phone ?? '' })
    })
  }, [id, isNew])

  if (notFound) return <EmptyState icon={XCircle} title="Startup not found">It may have been deleted.</EmptyState>
  if (!s)
    return (
      <div className="grid place-items-center py-32 text-brand-700">
        <Spinner className="h-6 w-6" />
      </div>
    )

  const set = <K extends keyof Startup>(k: K, v: Startup[K]) => setS((cur) => (cur ? { ...cur, [k]: v } : cur))
  const setSh = <K extends keyof Startup['shariah']>(k: K, v: Startup['shariah'][K]) =>
    setS((cur) => (cur ? { ...cur, shariah: { ...cur.shariah, [k]: v } } : cur))

  const clean = (patch: Partial<Startup> = {}): Startup => {
    const merged = { ...s, ...patch }
    return {
      ...merged,
      name: merged.name.trim(),
      website: merged.website?.trim() || undefined,
      impacts: toList(impactsText),
      risks: toList(risksText),
      whyInvest: merged.whyInvest.filter((w) => w.title.trim()),
      impactMetrics: merged.impactMetrics.filter((m) => m.label.trim() && m.value.trim()),
      founders: merged.founders.filter((f) => f.name.trim()),
      adminNote: merged.adminNote?.trim() || undefined,
    }
  }

  const save = async (patch: Partial<Startup> = {}, message = 'Saved') => {
    setError(null)
    if (!s.name.trim()) return setError('Give the startup a name before saving.')
    const next = clean(patch)
    if (next.status === 'published') {
      if (!next.tagline || !next.sector) return setError('A live listing needs at least a tagline and sector.')
      if (next.shariah.status === 'non_compliant') return setError('A listing marked “Not compliant” can’t be published. Change the Shariah verdict or keep it unpublished.')
    }
    setBusy(true)
    try {
      const saved = await api.adminSaveStartup(next, contact.email.trim() ? { ...contact, phone: contact.phone || undefined } : null)
      setS({ ...saved, adminNote: saved.adminNote ?? '' })
      setFlash(message)
      setTimeout(() => setFlash(null), 2500)
      if (isNew) navigate(`/admin/startups/${saved.id}`, { replace: true })
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  const approve = () => {
    const verdict = s.shariah.status === 'under_review' ? suggestedVerdict(s) : s.shariah.status
    save(
      {
        status: 'published',
        shariah: { ...s.shariah, status: verdict, reviewedBy: s.shariah.reviewedBy || BOARD, reviewedAt: s.shariah.reviewedAt || today() },
      },
      'Approved and published',
    )
  }

  const sendBack = (status: Extract<ListingStatus, 'changes_requested' | 'rejected'>) => {
    if (!s.adminNote?.trim()) return setError('Add a note for the founder first, so they know what to change.')
    save({ status }, status === 'rejected' ? 'Listing rejected' : 'Changes requested')
  }

  const remove = async () => {
    if (!window.confirm(`Delete “${s.name}” permanently? Its expressions of interest will be deleted too. This can’t be undone.`)) return
    setBusy(true)
    try {
      await api.adminDeleteStartup(s.id)
      navigate('/admin/startups', { replace: true })
    } catch (e) {
      setError((e as Error).message)
      setBusy(false)
    }
  }

  const suggestion = suggestedVerdict(s)
  const halal = halalScore(s)
  const ls = LISTING_STATUS[s.status]

  return (
    <div>
      <Link to="/admin/startups" className="inline-flex items-center gap-1 text-sm text-smoke-300 hover:text-brand-700">
        <ArrowLeft size={15} /> All startups
      </Link>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <SplitTitle light={isNew ? 'Add' : 'Edit'} bold={isNew ? 'Startup' : s.name || 'Startup'} className="text-3xl text-ink" />
        {!isNew && <Pill tone={ls.tone}>{ls.label}</Pill>}
        {!isNew && !s.ownerId && <Pill tone="grey">Added by admin</Pill>}
      </div>

      {s.status === 'pending' && (
        <div className="mt-6 rounded-3xl border border-gold-500/30 bg-gold-100/80 p-5">
          <p className="font-semibold text-gold-700">This listing is waiting for review</p>
          <p className="mt-1 text-sm text-gold-700/90">
            Check the declared Shariah figures below, adjust Maqasid and SDG scores if needed, then approve, request changes or reject.
            The figures suggest: <b>{SHARIAH_STATUS[suggestion].label}</b>.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" onClick={approve} disabled={busy} className="btn-primary inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold">
              <CheckCircle2 size={16} /> Approve &amp; publish
            </button>
            <button type="button" onClick={() => sendBack('changes_requested')} disabled={busy} className="btn-ghost inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium">
              <RotateCcw size={15} /> Request changes
            </button>
            <button type="button" onClick={() => sendBack('rejected')} disabled={busy} className="inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm text-rose-700 hover:bg-rose-50">
              <XCircle size={15} /> Reject
            </button>
          </div>
        </div>
      )}

      {error && <p className="mt-5 rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}

      <div className="mt-6 grid items-start gap-6 xl:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <Section title="Company">
            <div className="grid gap-4 sm:grid-cols-2">
              <F label="Name">
                <input className="field" value={s.name} onChange={(e) => set('name', e.target.value)} />
              </F>
              <F label="Website">
                <input className="field" type="url" placeholder="https://" value={s.website ?? ''} onChange={(e) => set('website', e.target.value)} />
              </F>
              <F label="Tagline" wide>
                <input className="field" maxLength={120} value={s.tagline} onChange={(e) => set('tagline', e.target.value)} />
              </F>
              <F label="Description" wide>
                <textarea className="field resize-y" rows={5} value={s.description} onChange={(e) => set('description', e.target.value)} />
              </F>
              <F label="Sector">
                <select className="field" value={s.sector} onChange={(e) => set('sector', e.target.value)}>
                  {SECTORS.map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </F>
              <F label="Stage">
                <select className="field" value={s.stage} onChange={(e) => set('stage', e.target.value)}>
                  {STAGES.map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </F>
              <F label="City">
                <input className="field" value={s.city} onChange={(e) => set('city', e.target.value)} />
              </F>
              <F label="Country">
                <input className="field" value={s.country} onChange={(e) => set('country', e.target.value)} />
              </F>
              <F label="Year founded">
                <input className="field" type="number" value={s.foundedYear} onChange={(e) => set('foundedYear', Number(e.target.value))} />
              </F>
              <F label="Team size">
                <input className="field" type="number" min={1} value={s.teamSize} onChange={(e) => set('teamSize', Number(e.target.value))} />
              </F>
            </div>
          </Section>

          <Section title="Shariah screening" subtitle="Figures declared by the founder, verified by you and the Shariah Board.">
            <div className="grid gap-4 sm:grid-cols-4">
              <Num label="Halal revenue %" value={s.shariah.halalRevenuePct} onChange={(v) => setSh('halalRevenuePct', v)} warn={s.shariah.halalRevenuePct < THRESHOLDS.minHalalRevenue} hint={`min ${THRESHOLDS.minHalalRevenue}%`} />
              <Num label="Interest-bearing debt %" value={s.shariah.debtRatioPct} onChange={(v) => setSh('debtRatioPct', v)} warn={s.shariah.debtRatioPct > THRESHOLDS.maxDebtRatio} hint={`max ${THRESHOLDS.maxDebtRatio}%`} />
              <Num label="Interest-bearing assets %" value={s.shariah.interestAssetsPct} onChange={(v) => setSh('interestAssetsPct', v)} warn={s.shariah.interestAssetsPct > THRESHOLDS.maxInterestAssets} hint={`max ${THRESHOLDS.maxInterestAssets}%`} />
              <Num label="Purification %" value={s.shariah.purificationPct} onChange={(v) => setSh('purificationPct', v)} hint={`suggested ${Math.max(0, Math.round((100 - s.shariah.halalRevenuePct) * 10) / 10)}%`} />
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              <F label="Shariah verdict">
                <select className="field" value={s.shariah.status} onChange={(e) => setSh('status', e.target.value as ShariahStatus)}>
                  {(Object.keys(SHARIAH_STATUS) as ShariahStatus[]).map((k) => (
                    <option key={k} value={k}>
                      {SHARIAH_STATUS[k].label}
                    </option>
                  ))}
                </select>
                <p className="mt-1 text-xs text-smoke-500">Figures suggest: {SHARIAH_STATUS[suggestion].label}</p>
              </F>
              <F label="Reviewed by">
                <input className="field" placeholder={BOARD} value={s.shariah.reviewedBy ?? ''} onChange={(e) => setSh('reviewedBy', e.target.value)} />
              </F>
              <F label="Review date">
                <input className="field" type="date" value={s.shariah.reviewedAt ?? ''} onChange={(e) => setSh('reviewedAt', e.target.value)} />
              </F>
              <F label="Shariah notes (shown publicly on the listing)" wide3>
                <textarea className="field resize-y" rows={3} value={s.shariah.notes ?? ''} onChange={(e) => setSh('notes', e.target.value)} />
              </F>
            </div>
            <p className="field-label mt-5">Contract structures</p>
            <div className="flex flex-wrap gap-2">
              {CONTRACTS.map((c) => (
                <button
                  key={c.key}
                  type="button"
                  className="chip !text-sm"
                  data-active={s.contracts.includes(c.key)}
                  onClick={() => set('contracts', s.contracts.includes(c.key) ? s.contracts.filter((x) => x !== c.key) : [...s.contracts, c.key])}
                >
                  {c.name}
                </button>
              ))}
            </div>
          </Section>

          <Section title="Maqasid & SDG alignment" subtitle="These scores drive investor matching — set them as the team’s assessment.">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {MAQASID.map((m) => (
                <div key={m.key} className="rounded-2xl bg-white/70 p-4">
                  <div className="flex items-baseline justify-between text-sm">
                    <span className="font-semibold text-ink">{m.name}</span>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={s.maqasid[m.key]}
                      onChange={(e) => set('maqasid', { ...s.maqasid, [m.key]: Math.max(0, Math.min(100, Number(e.target.value))) })}
                      className="w-16 rounded-lg border border-brand-900/10 bg-white px-2 py-0.5 text-right font-numeric text-brand-700"
                      aria-label={`${m.name} score`}
                    />
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={1}
                    value={s.maqasid[m.key]}
                    onChange={(e) => set('maqasid', { ...s.maqasid, [m.key]: Number(e.target.value) })}
                    className="mt-3 w-full accent-brand-700"
                    aria-label={`${m.name} slider`}
                  />
                  <p className="text-xs text-smoke-500">{m.label}</p>
                </div>
              ))}
            </div>
            <p className="field-label mt-6">Sustainable Development Goals</p>
            <div className="flex flex-wrap gap-2">
              {SDGS.map((g) => {
                const on = s.sdgs.includes(g.id)
                return (
                  <button
                    key={g.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => set('sdgs', on ? s.sdgs.filter((x) => x !== g.id) : [...s.sdgs, g.id])}
                    className={`flex items-center gap-2 rounded-xl border py-1 pr-3 pl-1 text-xs transition ${on ? 'border-brand-600 bg-brand-50 text-ink' : 'border-brand-900/10 bg-white/70 text-smoke-300'}`}
                  >
                    <SdgBadge id={g.id} /> {g.name}
                  </button>
                )
              })}
            </div>
          </Section>

          <Section title="The raise & risk">
            <div className="grid gap-4 sm:grid-cols-2">
              <F label="Seeking (informational)">
                <input className="field" placeholder="QAR 500k – 1M" value={s.fundingSought} onChange={(e) => set('fundingSought', e.target.value)} />
              </F>
              <F label="Use of funds">
                <input className="field" value={s.useOfFunds} onChange={(e) => set('useOfFunds', e.target.value)} />
              </F>
              <F label="Risk level">
                <select className="field" value={s.risk} onChange={(e) => set('risk', e.target.value as Startup['risk'])}>
                  {RISK_LEVELS.map((r) => (
                    <option key={r.key} value={r.key}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </F>
              <F label="Horizon">
                <select className="field" value={s.horizon} onChange={(e) => set('horizon', e.target.value as Startup['horizon'])}>
                  {HORIZONS.map((h) => (
                    <option key={h.key} value={h.key}>
                      {h.name} ({h.description})
                    </option>
                  ))}
                </select>
              </F>
              <F label="Impacts (comma separated)">
                <input className="field" value={impactsText} onChange={(e) => setImpactsText(e.target.value)} />
              </F>
              <F label="Risks (comma separated)">
                <input className="field" value={risksText} onChange={(e) => setRisksText(e.target.value)} />
              </F>
            </div>

            <ListEditor
              label="Why invest?"
              items={s.whyInvest}
              onChange={(v) => set('whyInvest', v)}
              empty={{ title: '', body: '' }}
              render={(w, upd) => (
                <div className="grid flex-1 gap-2 sm:grid-cols-[200px_1fr]">
                  <input className="field" placeholder="Headline" value={w.title} onChange={(e) => upd({ ...w, title: e.target.value })} />
                  <input className="field" placeholder="Detail" value={w.body} onChange={(e) => upd({ ...w, body: e.target.value })} />
                </div>
              )}
            />
            <ListEditor
              label="Impact metrics"
              items={s.impactMetrics}
              onChange={(v) => set('impactMetrics', v)}
              empty={{ label: '', value: '' }}
              render={(m, upd) => (
                <div className="grid flex-1 grid-cols-[1fr_140px] gap-2">
                  <input className="field" placeholder="e.g. Jobs created" value={m.label} onChange={(e) => upd({ ...m, label: e.target.value })} />
                  <input className="field" placeholder="Value" value={m.value} onChange={(e) => upd({ ...m, value: e.target.value })} />
                </div>
              )}
            />
          </Section>

          <Section title="Team & contact" subtitle="Contact details are private until an investor expresses interest.">
            <ListEditor
              label="Founders"
              items={s.founders}
              onChange={(v) => set('founders', v)}
              empty={{ name: '', role: 'Co-founder' }}
              render={(f, upd) => (
                <div className="grid flex-1 grid-cols-2 gap-2">
                  <input className="field" placeholder="Name" value={f.name} onChange={(e) => upd({ ...f, name: e.target.value })} />
                  <input className="field" placeholder="Role" value={f.role} onChange={(e) => upd({ ...f, role: e.target.value })} />
                </div>
              )}
            />
            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              <F label="Contact person">
                <input className="field" value={contact.contactName} onChange={(e) => setContact({ ...contact, contactName: e.target.value })} />
              </F>
              <F label="Contact email">
                <input className="field" type="email" value={contact.email} onChange={(e) => setContact({ ...contact, email: e.target.value })} />
              </F>
              <F label="Phone">
                <input className="field" type="tel" value={contact.phone ?? ''} onChange={(e) => setContact({ ...contact, phone: e.target.value })} />
              </F>
            </div>
          </Section>
        </div>

        {/* Publishing panel */}
        <aside className="space-y-5 xl:sticky xl:top-24">
          <div className="frost-card rounded-3xl p-5">
            <p className="text-sm font-semibold text-ink">Publishing</p>
            <F label="Listing status" className="mt-4">
              <select className="field" value={s.status} onChange={(e) => set('status', e.target.value as ListingStatus)}>
                {(Object.keys(LISTING_STATUS) as ListingStatus[]).map((k) => (
                  <option key={k} value={k}>
                    {LISTING_STATUS[k].label}
                  </option>
                ))}
              </select>
            </F>
            <label className="mt-4 flex cursor-pointer items-center justify-between rounded-2xl bg-white/70 px-4 py-3 text-sm">
              <span className="inline-flex items-center gap-2 text-ink">
                <Star size={15} className={s.featured ? 'fill-gold-400 text-gold-500' : 'text-smoke-500'} /> Featured
              </span>
              <input type="checkbox" checked={!!s.featured} onChange={(e) => set('featured', e.target.checked)} className="h-4 w-4 accent-brand-700" />
            </label>
            <F label="Note to founder (shown on their dashboard)" className="mt-4">
              <textarea
                className="field resize-y"
                rows={3}
                placeholder="e.g. Please upload your latest audited accounts."
                value={s.adminNote ?? ''}
                onChange={(e) => set('adminNote', e.target.value)}
              />
            </F>
            <button type="button" onClick={() => save()} disabled={busy} className="btn-primary mt-5 flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold">
              {busy ? <Spinner /> : <Save size={16} />} {isNew ? 'Create startup' : 'Save changes'}
            </button>
            {flash && <p className="mt-3 text-center text-sm font-medium text-emerald-700">{flash} ✓</p>}
            {!isNew && (
              <Link to={`/opportunities/${s.slug}`} className="mt-3 flex items-center justify-center gap-1.5 text-sm text-brand-700 hover:underline">
                <Eye size={15} /> View listing page
              </Link>
            )}
          </div>

          <div className="frost-card flex items-center gap-4 rounded-3xl p-5">
            <Ring value={halal} size={64} stroke={7} color={halal >= 99 ? '#2d4785' : '#b8992f'} label={`${halal}`} sublabel="halal" />
            <p className="text-xs leading-relaxed text-smoke-300">Halal score shown on cards, calculated from the screening figures and verdict.</p>
          </div>

          <div>
            <p className="mb-2 text-xs font-medium text-smoke-500">Card preview</p>
            <div className="pointer-events-none">
              <StartupCard startup={clean()} />
            </div>
          </div>

          {!isNew && (
            <button type="button" onClick={remove} disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-full border border-rose-200 px-5 py-2.5 text-sm text-rose-700 hover:bg-rose-50">
              <Trash2 size={15} /> Delete startup
            </button>
          )}
        </aside>
      </div>
    </div>
  )
}

function Section({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  return (
    <section className="frost-card rounded-3xl p-6">
      <h2 className="text-lg font-medium text-ink">{title}</h2>
      {subtitle && <p className="mt-0.5 text-sm text-smoke-300">{subtitle}</p>}
      <div className="mt-5">{children}</div>
    </section>
  )
}

function F({ label, children, wide, wide3, className = '' }: { label: string; children: ReactNode; wide?: boolean; wide3?: boolean; className?: string }) {
  return (
    <label className={`block ${wide ? 'sm:col-span-2' : ''} ${wide3 ? 'sm:col-span-3' : ''} ${className}`}>
      <span className="field-label">{label}</span>
      {children}
    </label>
  )
}

function Num({ label, value, onChange, warn = false, hint }: { label: string; value: number; onChange: (v: number) => void; warn?: boolean; hint: string }) {
  return (
    <label className="block rounded-2xl bg-white/70 p-3">
      <span className="field-label">{label}</span>
      <input
        type="number"
        min={0}
        max={100}
        step={0.1}
        value={value}
        onChange={(e) => onChange(Math.max(0, Math.min(100, Number(e.target.value))))}
        className={`field font-numeric ${warn ? '!border-rose-400' : ''}`}
      />
      <span className={`mt-1 block text-xs ${warn ? 'font-medium text-rose-600' : 'text-smoke-500'}`}>{hint}</span>
    </label>
  )
}

function ListEditor<T>({
  label,
  items,
  onChange,
  empty,
  render,
}: {
  label: string
  items: T[]
  onChange: (v: T[]) => void
  empty: T
  render: (item: T, update: (v: T) => void) => ReactNode
}) {
  return (
    <div className="mt-6">
      <p className="field-label">{label}</p>
      <div className="space-y-2">
        {items.map((item, i) => (
          <div key={i} className="flex items-start gap-2">
            {render(item, (v) => onChange(items.map((x, j) => (j === i ? v : x))))}
            <button
              type="button"
              onClick={() => onChange(items.filter((_, j) => j !== i))}
              className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-smoke-500 hover:bg-rose-50 hover:text-rose-600"
              aria-label={`Remove from ${label}`}
            >
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </div>
      <button type="button" onClick={() => onChange([...items, empty])} className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-brand-700">
        <Plus size={15} /> Add
      </button>
    </div>
  )
}
