import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Info, Plus, Trash2 } from 'lucide-react'
import AuthShell from '../../components/platform/AuthShell'
import Wizard, { OptionCard, StepIntro } from '../../components/platform/Wizard'
import StartupCard from '../../components/platform/StartupCard'
import { SdgBadge, Spinner } from '../../components/platform/ui'
import { useAuth } from '../../context/AuthContext'
import { api } from '../../lib/api'
import { useDocumentTitle } from '../../lib/hooks'
import { THRESHOLDS } from '../../lib/matching'
import { CONTRACTS, HORIZONS, MAQASID, RISK_LEVELS, SDGS, SECTORS, STAGES } from '../../lib/taxonomy'
import type { Startup, StartupContact } from '../../lib/types'

const STEPS = ['Company', 'Shariah', 'Impact', 'The raise', 'Team', 'Review']

function blankStartup(orgName = ''): Startup {
  const now = new Date().toISOString()
  return {
    id: 'draft',
    slug: '',
    ownerId: null,
    status: 'draft',
    name: orgName,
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
    whyInvest: [
      { title: '', body: '' },
      { title: '', body: '' },
      { title: '', body: '' },
    ],
    impacts: [],
    risks: [],
    impactMetrics: [
      { label: '', value: '' },
      { label: '', value: '' },
      { label: '', value: '' },
    ],
    founders: [{ name: '', role: 'Founder & CEO' }],
    createdAt: now,
    updatedAt: now,
  }
}

const listToText = (l: string[]) => l.join(', ')
const textToList = (t: string) =>
  t
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean)

export function StartupListingWizard({ onDone, mode }: { onDone: (s: Startup) => void; mode: 'onboarding' | 'edit' }) {
  const { profile, setProfile } = useAuth()
  const [loading, setLoading] = useState(true)
  const [s, setS] = useState<Startup>(() => blankStartup(profile?.organisation))
  const [contact, setContact] = useState<Omit<StartupContact, 'startupId'>>({
    contactName: profile?.fullName ?? '',
    email: profile?.email ?? '',
    phone: profile?.phone ?? '',
  })
  const [impactsText, setImpactsText] = useState('')
  const [risksText, setRisksText] = useState('')
  const [step, setStep] = useState(0)
  const [busy, setBusy] = useState<false | 'draft' | 'submit'>(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!profile) return
    api.getMyStartup(profile.id).then((res) => {
      if (res) {
        const st = res.startup
        setS({
          ...st,
          whyInvest: [...st.whyInvest, ...Array(Math.max(0, 3 - st.whyInvest.length)).fill({ title: '', body: '' })],
          impactMetrics: [...st.impactMetrics, ...Array(Math.max(0, 3 - st.impactMetrics.length)).fill({ label: '', value: '' })],
          founders: st.founders.length ? st.founders : [{ name: profile.fullName, role: 'Founder & CEO' }],
        })
        setImpactsText(listToText(st.impacts))
        setRisksText(listToText(st.risks))
        if (res.contact) setContact({ contactName: res.contact.contactName, email: res.contact.email, phone: res.contact.phone ?? '' })
      } else {
        setS((cur) => ({ ...cur, founders: [{ name: profile.fullName, role: 'Founder & CEO' }] }))
      }
      setLoading(false)
    })
  }, [profile])

  const set = <K extends keyof Startup>(k: K, v: Startup[K]) => setS((cur) => ({ ...cur, [k]: v }))
  const setSh = (k: keyof Startup['shariah'], v: number | string) => setS((cur) => ({ ...cur, shariah: { ...cur.shariah, [k]: v } }))

  const validate = (i: number): string | null => {
    if (i === 0) {
      if (!s.name.trim()) return 'Add your company name.'
      if (s.tagline.trim().length < 10) return 'Add a one-line tagline (at least 10 characters).'
      if (s.description.trim().length < 60) return 'Describe your business in a little more detail (at least 60 characters).'
    }
    if (i === 1 && s.contracts.length === 0) return 'Pick at least one contract structure you’re open to.'
    if (i === 2 && s.sdgs.length === 0) return 'Select at least one SDG your business contributes to.'
    if (i === 3 && !s.fundingSought.trim()) return 'Tell investors roughly how much you’re looking to raise.'
    if (i === 4) {
      if (!contact.contactName.trim() || !/^\S+@\S+\.\S+$/.test(contact.email)) return 'Add a contact name and a valid email.'
      if (!s.founders.some((f) => f.name.trim())) return 'Add at least one founder.'
    }
    return null
  }

  const clean = (): Startup => ({
    ...s,
    name: s.name.trim(),
    tagline: s.tagline.trim(),
    website: s.website?.trim() || undefined,
    impacts: textToList(impactsText),
    risks: textToList(risksText),
    whyInvest: s.whyInvest.filter((w) => w.title.trim()),
    impactMetrics: s.impactMetrics.filter((m) => m.label.trim() && m.value.trim()),
    founders: s.founders.filter((f) => f.name.trim()),
    shariah: { ...s.shariah, purificationPct: Math.max(0, Math.round((100 - s.shariah.halalRevenuePct) * 10) / 10) },
  })

  const save = async (submit: boolean) => {
    if (!profile) return
    for (let i = 0; i < STEPS.length - 1; i++) {
      const err = validate(i)
      if (err && submit) {
        setStep(i)
        return setError(err)
      }
    }
    if (!s.name.trim()) return setError('Add your company name before saving.')
    setBusy(submit ? 'submit' : 'draft')
    setError(null)
    try {
      const saved = await api.saveMyStartup(profile.id, clean(), { ...contact, phone: contact.phone || undefined }, submit)
      if (!profile.onboarded || profile.organisation !== saved.name)
        setProfile(await api.updateProfile(profile.id, { onboarded: true, organisation: saved.name }))
      onDone(saved)
    } catch (e) {
      setError((e as Error).message)
      setBusy(false)
    }
  }

  const next = () => {
    const err = validate(step)
    if (err) return setError(err)
    setError(null)
    if (step < STEPS.length - 1) return setStep(step + 1)
    save(s.status !== 'published')
  }

  if (loading)
    return (
      <div className="grid place-items-center py-24 text-brand-700">
        <Spinner className="h-6 w-6" />
      </div>
    )

  const live = s.status === 'published'
  const finishLabel = live ? 'Save changes' : 'Submit for review'
  const purification = Math.max(0, Math.round((100 - s.shariah.halalRevenuePct) * 10) / 10)

  return (
    <Wizard
      steps={STEPS}
      current={step}
      onBack={() => {
        setError(null)
        setStep((x) => Math.max(0, x - 1))
      }}
      onNext={next}
      busy={busy !== false}
      error={error}
      nextLabel={step === STEPS.length - 1 ? finishLabel : undefined}
      extraAction={
        !live && (
          <button type="button" onClick={() => save(false)} disabled={busy !== false} className="btn-ghost rounded-full px-5 py-3 text-sm font-medium">
            {busy === 'draft' ? 'Saving…' : 'Save draft'}
          </button>
        )
      }
    >
      {step === 0 && (
        <>
          <StepIntro title="Your" bold="Company">
            {mode === 'onboarding'
              ? 'This becomes your public listing. You can save a draft at any point and come back later.'
              : 'Update your public listing.'}
          </StepIntro>
          <div className="grid gap-4 sm:grid-cols-2">
            <F label="Company name" id="name">
              <input id="name" className="field" value={s.name} onChange={(e) => set('name', e.target.value)} />
            </F>
            <F label="Website" id="web" optional>
              <input id="web" className="field" type="url" placeholder="https://" value={s.website ?? ''} onChange={(e) => set('website', e.target.value)} />
            </F>
            <F label="One-line tagline" id="tag" className="sm:col-span-2">
              <input id="tag" className="field" maxLength={120} placeholder="What you do, in one sentence" value={s.tagline} onChange={(e) => set('tagline', e.target.value)} />
            </F>
            <F label="Description" id="desc" className="sm:col-span-2">
              <textarea
                id="desc"
                rows={5}
                className="field resize-none"
                placeholder="What problem do you solve, for whom, and how do you make money?"
                value={s.description}
                onChange={(e) => set('description', e.target.value)}
              />
            </F>
            <F label="Sector" id="sector">
              <select id="sector" className="field" value={s.sector} onChange={(e) => set('sector', e.target.value)}>
                {SECTORS.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </F>
            <F label="Stage" id="stage">
              <select id="stage" className="field" value={s.stage} onChange={(e) => set('stage', e.target.value)}>
                {STAGES.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </F>
            <F label="City" id="city">
              <input id="city" className="field" value={s.city} onChange={(e) => set('city', e.target.value)} />
            </F>
            <F label="Country" id="country">
              <input id="country" className="field" value={s.country} onChange={(e) => set('country', e.target.value)} />
            </F>
            <F label="Year founded" id="year">
              <input id="year" type="number" min={1950} max={2100} className="field" value={s.foundedYear} onChange={(e) => set('foundedYear', Number(e.target.value))} />
            </F>
            <F label="Team size" id="team">
              <input id="team" type="number" min={1} className="field" value={s.teamSize} onChange={(e) => set('teamSize', Number(e.target.value))} />
            </F>
          </div>
        </>
      )}

      {step === 1 && (
        <>
          <StepIntro title="Shariah" bold="Disclosure">
            Your best honest estimate from your latest accounts. The TharwaQa Shariah Board verifies these figures and
            sets your final screening status — it isn’t self-certified.
          </StepIntro>
          <div className="grid gap-6 sm:grid-cols-3">
            <Pct
              label="Revenue from halal activities"
              hint={`At least ${THRESHOLDS.minHalalRevenue}% to qualify`}
              value={s.shariah.halalRevenuePct}
              onChange={(v) => setSh('halalRevenuePct', v)}
              warn={s.shariah.halalRevenuePct < THRESHOLDS.minHalalRevenue}
            />
            <Pct
              label="Interest-bearing debt ÷ total assets"
              hint={`Must stay below ${THRESHOLDS.maxDebtRatio}%`}
              value={s.shariah.debtRatioPct}
              onChange={(v) => setSh('debtRatioPct', v)}
              warn={s.shariah.debtRatioPct > THRESHOLDS.maxDebtRatio}
            />
            <Pct
              label="Interest-bearing cash & securities ÷ total assets"
              hint={`Must stay below ${THRESHOLDS.maxInterestAssets}%`}
              value={s.shariah.interestAssetsPct}
              onChange={(v) => setSh('interestAssetsPct', v)}
              warn={s.shariah.interestAssetsPct > THRESHOLDS.maxInterestAssets}
            />
          </div>
          {purification > 0 && (
            <p className="mt-4 flex gap-2 rounded-2xl bg-gold-100 p-3 text-sm text-gold-700">
              <Info size={16} className="mt-0.5 shrink-0" /> Investors would be asked to purify about {purification}% of returns.
            </p>
          )}
          <F label="Describe any non-halal or interest-related income or financing" id="sh-notes" optional className="mt-6">
            <textarea
              id="sh-notes"
              rows={3}
              className="field resize-none"
              placeholder="e.g. a conventional overdraft we plan to replace, interest on a current account…"
              value={s.shariah.notes ?? ''}
              onChange={(e) => setSh('notes', e.target.value)}
            />
          </F>
          <p className="field-label mt-6">Contract structures you’re open to</p>
          <div className="grid gap-3 sm:grid-cols-2">
            {CONTRACTS.map((c) => (
              <OptionCard
                key={c.key}
                multi
                selected={s.contracts.includes(c.key)}
                onClick={() => set('contracts', s.contracts.includes(c.key) ? s.contracts.filter((x) => x !== c.key) : [...s.contracts, c.key])}
                title={c.name}
                description={c.summary}
              />
            ))}
          </div>
        </>
      )}

      {step === 2 && (
        <>
          <StepIntro title="Your" bold="Impact">
            Rate how strongly your business serves each Maqasid, and choose the SDGs you contribute to. Our team reviews
            these scores before publishing.
          </StepIntro>
          <div className="grid gap-5 sm:grid-cols-2">
            {MAQASID.map((m) => (
              <div key={m.key} className="rounded-2xl bg-white/70 p-4">
                <div className="flex items-baseline justify-between">
                  <label htmlFor={`mq-${m.key}`} className="text-sm font-semibold text-ink">
                    {m.name} <span className="font-normal text-smoke-500">· {m.short}</span>
                  </label>
                  <span className="font-numeric text-sm text-brand-700">{s.maqasid[m.key]}</span>
                </div>
                <input
                  id={`mq-${m.key}`}
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={s.maqasid[m.key]}
                  onChange={(e) => set('maqasid', { ...s.maqasid, [m.key]: Number(e.target.value) })}
                  className="mt-3 w-full accent-brand-700"
                />
                <p className="mt-1 text-xs text-smoke-500">{m.sectors}</p>
              </div>
            ))}
          </div>
          <p className="field-label mt-7">Sustainable Development Goals (up to 5)</p>
          <div className="flex flex-wrap gap-2">
            {SDGS.map((g) => {
              const on = s.sdgs.includes(g.id)
              return (
                <button
                  key={g.id}
                  type="button"
                  aria-pressed={on}
                  title={g.name}
                  onClick={() => set('sdgs', on ? s.sdgs.filter((x) => x !== g.id) : s.sdgs.length < 5 ? [...s.sdgs, g.id] : s.sdgs)}
                  className={`flex items-center gap-2 rounded-xl border py-1.5 pr-3 pl-1.5 text-xs transition ${
                    on ? 'border-brand-600 bg-brand-50 text-ink' : 'border-brand-900/10 bg-white/70 text-smoke-300'
                  }`}
                >
                  <SdgBadge id={g.id} /> {g.name}
                </button>
              )
            })}
          </div>
          <p className="field-label mt-7">Impact metrics investors will see</p>
          <div className="space-y-2">
            {s.impactMetrics.map((m, i) => (
              <div key={i} className="grid grid-cols-[1fr_140px] gap-2">
                <input
                  className="field"
                  placeholder={['e.g. Jobs created', 'e.g. Families supported', 'e.g. Tonnes of CO₂ avoided'][i] ?? 'Metric'}
                  value={m.label}
                  onChange={(e) => set('impactMetrics', s.impactMetrics.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))}
                  aria-label={`Metric ${i + 1} label`}
                />
                <input
                  className="field"
                  placeholder="Value"
                  value={m.value}
                  onChange={(e) => set('impactMetrics', s.impactMetrics.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)))}
                  aria-label={`Metric ${i + 1} value`}
                />
              </div>
            ))}
          </div>
          <F label="Impact keywords (comma separated)" id="impacts" className="mt-6">
            <input id="impacts" className="field" placeholder="e.g. Food security, Green jobs, Water saving" value={impactsText} onChange={(e) => setImpactsText(e.target.value)} />
          </F>
        </>
      )}

      {step === 3 && (
        <>
          <StepIntro title="The" bold="Raise">
            Informational only — TharwaQa never collects or moves funds. Interested investors contact you directly.
          </StepIntro>
          <div className="grid gap-4 sm:grid-cols-2">
            <F label="Amount you’re looking to raise" id="raise">
              <input id="raise" className="field" placeholder="e.g. QAR 500k – 1M" value={s.fundingSought} onChange={(e) => set('fundingSought', e.target.value)} />
            </F>
            <F label="Use of funds" id="use">
              <input id="use" className="field" placeholder="e.g. A second production line" value={s.useOfFunds} onChange={(e) => set('useOfFunds', e.target.value)} />
            </F>
          </div>
          <p className="field-label mt-6">Risk level (your honest view)</p>
          <div className="grid gap-3 sm:grid-cols-3" role="radiogroup">
            {RISK_LEVELS.map((r) => (
              <OptionCard key={r.key} selected={s.risk === r.key} onClick={() => set('risk', r.key)} title={r.name} description={r.description} />
            ))}
          </div>
          <p className="field-label mt-6">Expected timeline for investors</p>
          <div className="grid gap-3 sm:grid-cols-3" role="radiogroup">
            {HORIZONS.map((h) => (
              <OptionCard key={h.key} selected={s.horizon === h.key} onClick={() => set('horizon', h.key)} title={h.name} description={h.description} />
            ))}
          </div>
          <p className="field-label mt-6">Why invest? Up to three reasons</p>
          <div className="space-y-3">
            {s.whyInvest.map((w, i) => (
              <div key={i} className="grid gap-2 sm:grid-cols-[200px_1fr]">
                <input
                  className="field"
                  placeholder="Headline"
                  value={w.title}
                  onChange={(e) => set('whyInvest', s.whyInvest.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)))}
                  aria-label={`Reason ${i + 1} headline`}
                />
                <input
                  className="field"
                  placeholder="One sentence of evidence"
                  value={w.body}
                  onChange={(e) => set('whyInvest', s.whyInvest.map((x, j) => (j === i ? { ...x, body: e.target.value } : x)))}
                  aria-label={`Reason ${i + 1} detail`}
                />
              </div>
            ))}
          </div>
          <F label="Key risks (comma separated)" id="risks" className="mt-6">
            <input id="risks" className="field" placeholder="e.g. Supply costs, Regulatory approvals" value={risksText} onChange={(e) => setRisksText(e.target.value)} />
          </F>
        </>
      )}

      {step === 4 && (
        <>
          <StepIntro title="Team &" bold="Contact">
            Founders appear on your listing. Contact details stay private — they’re only shared with investors who submit
            an Expression of Interest.
          </StepIntro>
          <p className="field-label">Founders</p>
          <div className="space-y-2">
            {s.founders.map((f, i) => (
              <div key={i} className="grid grid-cols-[1fr_1fr_auto] gap-2">
                <input className="field" placeholder="Full name" value={f.name} onChange={(e) => set('founders', s.founders.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))} aria-label={`Founder ${i + 1} name`} />
                <input className="field" placeholder="Role" value={f.role} onChange={(e) => set('founders', s.founders.map((x, j) => (j === i ? { ...x, role: e.target.value } : x)))} aria-label={`Founder ${i + 1} role`} />
                <button
                  type="button"
                  onClick={() => set('founders', s.founders.filter((_, j) => j !== i))}
                  disabled={s.founders.length === 1}
                  className="grid w-11 place-items-center rounded-xl text-smoke-500 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-30"
                  aria-label="Remove founder"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
          {s.founders.length < 4 && (
            <button type="button" onClick={() => set('founders', [...s.founders, { name: '', role: 'Co-founder' }])} className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-brand-700">
              <Plus size={15} /> Add founder
            </button>
          )}
          <div className="mt-7 grid gap-4 rounded-2xl bg-white/70 p-5 sm:grid-cols-3">
            <F label="Contact person" id="cn">
              <input id="cn" className="field" value={contact.contactName} onChange={(e) => setContact({ ...contact, contactName: e.target.value })} />
            </F>
            <F label="Email for investor enquiries" id="ce">
              <input id="ce" type="email" className="field" value={contact.email} onChange={(e) => setContact({ ...contact, email: e.target.value })} />
            </F>
            <F label="Phone" id="cp" optional>
              <input id="cp" type="tel" className="field" value={contact.phone ?? ''} onChange={(e) => setContact({ ...contact, phone: e.target.value })} />
            </F>
          </div>
        </>
      )}

      {step === 5 && (
        <>
          <StepIntro title="Review &" bold={live ? 'Save' : 'Submit'}>
            {live
              ? 'Your listing is live. Changes are visible to investors as soon as you save.'
              : 'Here’s how your card will look. Once submitted, our team and Shariah Board review your listing — usually within 5 working days — and may ask for supporting documents.'}
          </StepIntro>
          <div className="grid items-start gap-6 md:grid-cols-[320px_1fr]">
            <div className="pointer-events-none">
              <StartupCard startup={{ ...clean(), shariah: { ...clean().shariah, status: s.shariah.status } }} />
            </div>
            <ul className="space-y-3 text-sm">
              {[
                ['Company', `${s.name} · ${s.sector} · ${s.stage}`],
                ['Shariah disclosure', `${s.shariah.halalRevenuePct}% halal revenue · ${s.shariah.debtRatioPct}% debt · ${s.shariah.interestAssetsPct}% interest-bearing assets`],
                ['Contracts', s.contracts.join(', ') || '—'],
                ['SDGs', s.sdgs.map((g) => `SDG ${g}`).join(', ') || '—'],
                ['Raise', s.fundingSought || '—'],
                ['Contact (private)', `${contact.contactName} · ${contact.email}`],
              ].map(([k, v]) => (
                <li key={k} className="rounded-2xl bg-white/70 px-4 py-3">
                  <p className="text-xs text-smoke-500">{k}</p>
                  <p className="mt-0.5 text-ink">{v}</p>
                </li>
              ))}
            </ul>
          </div>
        </>
      )}
    </Wizard>
  )
}

function F({ label, id, optional, className = '', children }: { label: string; id: string; optional?: boolean; className?: string; children: React.ReactNode }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="field-label">
        {label} {optional && <span className="font-normal text-smoke-500">(optional)</span>}
      </label>
      {children}
    </div>
  )
}

function Pct({ label, hint, value, onChange, warn }: { label: string; hint: string; value: number; onChange: (v: number) => void; warn: boolean }) {
  return (
    <div className="rounded-2xl bg-white/70 p-4">
      <p className="min-h-10 text-sm font-medium text-ink">{label}</p>
      <div className="relative mt-3">
        <input
          type="number"
          min={0}
          max={100}
          step={0.1}
          value={value}
          onChange={(e) => onChange(Math.max(0, Math.min(100, Number(e.target.value))))}
          className={`field pr-9 font-numeric text-lg ${warn ? '!border-rose-400' : ''}`}
          aria-label={label}
        />
        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-smoke-500">%</span>
      </div>
      <p className={`mt-2 text-xs ${warn ? 'font-medium text-rose-600' : 'text-smoke-500'}`}>{hint}</p>
    </div>
  )
}

export default function StartupOnboarding() {
  useDocumentTitle('Your startup listing')
  const navigate = useNavigate()
  return (
    <AuthShell
      wide
      aside={{
        eyebrow: 'Step 2 of 2 · Your listing',
        title: 'Tell investors what you build — and what it stands for.',
        points: ['Save a draft any time', 'Reviewed by our team & Shariah Board', 'Contact details stay private until an investor expresses interest'],
      }}
    >
      <StartupListingWizard mode="onboarding" onDone={() => navigate('/startup', { replace: true })} />
    </AuthShell>
  )
}
