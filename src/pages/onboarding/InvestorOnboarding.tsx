import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { HandHeart, Plane } from 'lucide-react'
import AuthShell from '../../components/platform/AuthShell'
import Wizard, { OptionCard, StepIntro } from '../../components/platform/Wizard'
import { SdgBadge } from '../../components/platform/ui'
import { useAuth } from '../../context/AuthContext'
import { api } from '../../lib/api'
import { useDocumentTitle } from '../../lib/hooks'
import {
  CONTRACTS,
  EXPERIENCE,
  HALAL_TOLERANCE,
  HORIZONS,
  MADHHABS,
  MAQASID,
  RISK_LEVELS,
  SDGS,
  SECTORS,
  TICKET_RANGES,
} from '../../lib/taxonomy'
import type { InvestorPreferences } from '../../lib/types'

const STEPS = ['Faith', 'Maqasid', 'SDGs', 'Sectors', 'Risk & horizon', 'Zakat & review']

export const defaultPreferences: InvestorPreferences = {
  madhhab: 'no_preference',
  maqasid: [],
  sdgs: [],
  halalTolerance: 'standard',
  sectors: [],
  contracts: [],
  risk: 'medium',
  horizon: 'medium',
  ticketRange: TICKET_RANGES[1],
  experience: 'beginner',
  exclusions: '',
  zakatTracking: true,
  hajjIntention: false,
}

function toggle<T>(list: T[], v: T, max?: number) {
  if (list.includes(v)) return list.filter((x) => x !== v)
  if (max && list.length >= max) return list
  return [...list, v]
}

export function InvestorPreferencesWizard({ initial, onSaved, finishLabel }: { initial?: InvestorPreferences; onSaved: () => void; finishLabel: string }) {
  const { profile, setProfile } = useAuth()
  const [step, setStep] = useState(0)
  const [p, setP] = useState<InvestorPreferences>(initial ?? defaultPreferences)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const set = <K extends keyof InvestorPreferences>(k: K, v: InvestorPreferences[K]) => setP((cur) => ({ ...cur, [k]: v }))

  const canNext = step === 1 ? p.maqasid.length > 0 : true

  const next = async () => {
    if (step < STEPS.length - 1) return setStep(step + 1)
    if (!profile) return
    setBusy(true)
    setError(null)
    try {
      const updated = await api.updateProfile(profile.id, { preferences: p, onboarded: true })
      setProfile(updated)
      onSaved()
    } catch (e) {
      setError((e as Error).message)
      setBusy(false)
    }
  }

  return (
    <Wizard
      steps={STEPS}
      current={step}
      onBack={() => setStep((s) => Math.max(0, s - 1))}
      onNext={next}
      canNext={canNext}
      busy={busy}
      error={error}
      nextLabel={step === STEPS.length - 1 ? finishLabel : undefined}
    >
      {step === 0 && (
        <>
          <StepIntro title="Your" bold="Faith preferences">
            We use your school of thought and halal tolerance to decide which opportunities you see and how each Shariah
            screening is explained.
          </StepIntro>
          <p className="field-label">School of thought (madhhab)</p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3" role="radiogroup">
            {MADHHABS.map((m) => (
              <OptionCard key={m.key} selected={p.madhhab === m.key} onClick={() => set('madhhab', m.key)} title={m.name} description={m.note} />
            ))}
          </div>
          <p className="field-label mt-7">Halal / haram tolerance</p>
          <div className="grid gap-3 lg:grid-cols-3" role="radiogroup">
            {HALAL_TOLERANCE.map((t) => (
              <OptionCard key={t.key} selected={p.halalTolerance === t.key} onClick={() => set('halalTolerance', t.key)} title={t.name} description={t.description} />
            ))}
          </div>
        </>
      )}

      {step === 1 && (
        <>
          <StepIntro title="Choose according to" bold="Maqasid al-Shariah">
            Which higher objectives of Islamic law matter most to you this cycle? Pick up to three — we’ll rank opportunities
            by how strongly they serve them. You can change this any time.
          </StepIntro>
          <div className="grid gap-3 sm:grid-cols-2">
            {MAQASID.map((m) => {
              const on = p.maqasid.includes(m.key)
              const rank = p.maqasid.indexOf(m.key)
              return (
                <OptionCard key={m.key} multi selected={on} onClick={() => set('maqasid', toggle(p.maqasid, m.key, 3))} title={`${m.name} · ${m.label}`} description={m.description}>
                  <span className="mb-2 flex items-center gap-2">
                    <span dir="rtl" className="text-lg text-gold-600">
                      {m.arabic}
                    </span>
                    {on && <span className="rounded-full bg-brand-700 px-2 py-0.5 text-[10px] font-semibold text-white">Priority {rank + 1}</span>}
                  </span>
                </OptionCard>
              )
            })}
          </div>
        </>
      )}

      {step === 2 && (
        <>
          <StepIntro title="Sustainable" bold="Development Goals">
            Pick up to five UN SDGs you most want your capital to advance. Opportunities contributing to them get a higher
            match score.
          </StepIntro>
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {SDGS.map((g) => {
              const on = p.sdgs.includes(g.id)
              return (
                <button
                  key={g.id}
                  type="button"
                  role="checkbox"
                  aria-checked={on}
                  onClick={() => set('sdgs', toggle(p.sdgs, g.id, 5))}
                  className={`flex items-center gap-3 rounded-2xl border p-2.5 text-left transition ${
                    on ? 'border-brand-600 bg-brand-50 shadow-[0_0_0_3px_rgba(74,103,173,0.15)]' : 'border-brand-900/10 bg-white/70 hover:border-brand-400'
                  } ${!on && p.sdgs.length >= 5 ? 'opacity-40' : ''}`}
                >
                  <SdgBadge id={g.id} size="md" />
                  <span className="text-sm text-ink">{g.name}</span>
                </button>
              )
            })}
          </div>
          <p className="mt-4 text-xs text-smoke-500">{p.sdgs.length} of 5 selected — optional</p>
        </>
      )}

      {step === 3 && (
        <>
          <StepIntro title="Sectors &" bold="Contracts">
            Optional. Leave blank to see everything.
          </StepIntro>
          <p className="field-label">Sectors you’re interested in</p>
          <div className="flex flex-wrap gap-2">
            {SECTORS.map((s) => (
              <button key={s} type="button" className="chip !py-1.5 !text-sm" data-active={p.sectors.includes(s)} onClick={() => set('sectors', toggle(p.sectors, s))}>
                {s}
              </button>
            ))}
          </div>
          <p className="field-label mt-7">Preferred Islamic contract types</p>
          <div className="grid gap-3 sm:grid-cols-2">
            {CONTRACTS.map((c) => (
              <OptionCard key={c.key} multi selected={p.contracts.includes(c.key)} onClick={() => set('contracts', toggle(p.contracts, c.key))} title={c.name} description={c.summary} />
            ))}
          </div>
          <label htmlFor="excl" className="field-label mt-7">
            Ethical exclusions <span className="font-normal text-smoke-500">(boycott lists, industries or countries to avoid)</span>
          </label>
          <textarea
            id="excl"
            rows={3}
            value={p.exclusions}
            onChange={(e) => set('exclusions', e.target.value)}
            className="field resize-none"
            placeholder="e.g. companies on the BDS list, tobacco suppliers…"
          />
        </>
      )}

      {step === 4 && (
        <>
          <StepIntro title="Risk &" bold="Horizon" />
          <p className="field-label">Risk appetite</p>
          <div className="grid gap-3 sm:grid-cols-3" role="radiogroup">
            {RISK_LEVELS.map((r) => (
              <OptionCard key={r.key} selected={p.risk === r.key} onClick={() => set('risk', r.key)} title={r.name} description={r.description} />
            ))}
          </div>
          <p className="field-label mt-7">Investment horizon</p>
          <div className="grid gap-3 sm:grid-cols-3" role="radiogroup">
            {HORIZONS.map((h) => (
              <OptionCard key={h.key} selected={p.horizon === h.key} onClick={() => set('horizon', h.key)} title={h.name} description={h.description} />
            ))}
          </div>
          <p className="field-label mt-7">Experience</p>
          <div className="grid gap-3 sm:grid-cols-3" role="radiogroup">
            {EXPERIENCE.map((x) => (
              <OptionCard key={x.key} selected={p.experience === x.key} onClick={() => set('experience', x.key)} title={x.name} description={x.description} />
            ))}
          </div>
          <label htmlFor="ticket" className="field-label mt-7">
            Typical amount you’d consider per opportunity <span className="font-normal text-smoke-500">(used for analysis only)</span>
          </label>
          <select id="ticket" value={p.ticketRange} onChange={(e) => set('ticketRange', e.target.value)} className="field sm:max-w-sm">
            {TICKET_RANGES.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </>
      )}

      {step === 5 && (
        <>
          <StepIntro title="Zakat, Hajj &" bold="Review">
            Optional intentions that shape your analytics. TharwaQa never collects or transfers donations — we point you to
            verified charities and record what you tell us.
          </StepIntro>
          <div className="grid gap-3 sm:grid-cols-2">
            <OptionCard multi selected={p.zakatTracking} onClick={() => set('zakatTracking', !p.zakatTracking)} title="Track Zakat on my holdings" description="Show Zakat-eligible value indicators and reminders.">
              <HandHeart size={20} className="mb-2 text-gold-600" />
            </OptionCard>
            <OptionCard multi selected={p.hajjIntention} onClick={() => set('hajjIntention', !p.hajjIntention)} title="I’m saving towards Hajj" description="Favour shorter-horizon opportunities and show a Hajj goal tracker.">
              <Plane size={20} className="mb-2 text-gold-600" />
            </OptionCard>
          </div>

          <div className="mt-8 grid gap-4 rounded-2xl bg-white/70 p-5 text-sm sm:grid-cols-2">
            <Summary label="Madhhab" value={MADHHABS.find((m) => m.key === p.madhhab)?.name} />
            <Summary label="Halal tolerance" value={HALAL_TOLERANCE.find((t) => t.key === p.halalTolerance)?.name} />
            <Summary label="Maqasid priorities" value={p.maqasid.map((k) => MAQASID.find((m) => m.key === k)?.name).join(', ')} />
            <Summary label="SDGs" value={p.sdgs.length ? p.sdgs.map((g) => `SDG ${g}`).join(', ') : 'Any'} />
            <Summary label="Sectors" value={p.sectors.join(', ') || 'All sectors'} />
            <Summary label="Risk · horizon" value={`${p.risk} · ${p.horizon}-term`} />
          </div>
        </>
      )}
    </Wizard>
  )
}

function Summary({ label, value }: { label: string; value?: string }) {
  return (
    <div>
      <p className="text-xs text-smoke-500">{label}</p>
      <p className="mt-0.5 font-medium text-ink">{value || '—'}</p>
    </div>
  )
}

export default function InvestorOnboarding() {
  useDocumentTitle('Your investor profile')
  const navigate = useNavigate()
  const { profile } = useAuth()
  return (
    <AuthShell
      wide
      aside={{
        eyebrow: 'Step 2 of 2 · Personalisation',
        title: `Assalamu alaikum${profile?.fullName ? `, ${profile.fullName.split(' ')[0]}` : ''}. Let’s shape your profile.`,
        points: ['Takes about 3 minutes', 'Used only to personalise your matches', 'Change it any time from your dashboard'],
      }}
    >
      <InvestorPreferencesWizard finishLabel="See my matches" onSaved={() => {
          const next = sessionStorage.getItem('tq_next')
          sessionStorage.removeItem('tq_next')
          navigate(next ?? '/dashboard', { replace: true })
        }}
      />
    </AuthShell>
  )
}
