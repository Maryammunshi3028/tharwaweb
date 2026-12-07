import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowLeft, ArrowRight, Building2, Check, Eye, EyeOff, MailCheck, TrendingUp } from 'lucide-react'
import AuthShell from '../../components/platform/AuthShell'
import { SplitTitle, Spinner } from '../../components/platform/ui'
import { api } from '../../lib/api'
import { useDocumentTitle } from '../../lib/hooks'

type Role = 'investor' | 'startup'

const roleCopy: Record<Role, { title: string; body: string; points: string[]; icon: typeof TrendingUp }> = {
  investor: {
    title: 'I want to invest',
    body: 'Discover screened local startups that match your Shariah and impact values.',
    points: ['Personal Maqasid & SDG profile', 'Halal score on every listing', 'Direct founder introductions'],
    icon: TrendingUp,
  },
  startup: {
    title: 'I’m raising for my business',
    body: 'List your startup or SME in front of values-aligned investors in Qatar.',
    points: ['Shariah Board screening', 'Maqasid & SDG impact profile', 'Investor interest, straight to your inbox'],
    icon: Building2,
  },
}

const asides = {
  investor: {
    eyebrow: 'For investors',
    title: 'Invest by what you believe in — not just what returns.',
    points: ['Choose your madhhab and halal tolerance', 'Prioritise Maqasid al-Shariah and UN SDGs', 'Express interest, meet founders directly'],
  },
  startup: {
    eyebrow: 'For startups & SMEs',
    title: 'Reach investors who care what your business stands for.',
    points: ['Shariah Board review of your listing', 'Show your impact through Maqasid & SDGs', 'Direct introductions to interested investors'],
  },
}

export default function SignUp() {
  useDocumentTitle('Create account')
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const roleParam = params.get('role')
  // Remember where "Connect now" was pressed so onboarding can return there.
  const next = params.get('next')
  if (next && next.startsWith('/') && !next.startsWith('//')) sessionStorage.setItem('tq_next', next)
  const role: Role | null = roleParam === 'startup' || roleParam === 'sme' ? 'startup' : roleParam === 'investor' ? 'investor' : null

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [organisation, setOrganisation] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [consents, setConsents] = useState({ terms: false, data: false, nonAdvisory: false, shariah: false })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [confirmEmail, setConfirmEmail] = useState(false)

  const pickRole = (r: Role) => setParams(next ? { role: r, next } : { role: r })
  const allConsented = Object.values(consents).every(Boolean)
  const pwOk = password.length >= 8

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!role) return
    setError(null)
    if (!pwOk) return setError('Use at least 8 characters for your password.')
    if (!allConsented) return setError('Please review and accept each item below to continue.')
    setBusy(true)
    try {
      const res = await api.signUp({
        email,
        password,
        fullName,
        role,
        phone: phone.trim() || undefined,
        organisation: organisation.trim() || undefined,
      })
      if (res.needsEmailConfirm) setConfirmEmail(true)
      else navigate(role === 'startup' ? '/onboarding/startup' : '/onboarding/investor', { replace: true })
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  if (confirmEmail)
    return (
      <AuthShell>
        <div className="frost-card rounded-3xl p-8 text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-brand-100 text-brand-700">
            <MailCheck size={26} />
          </span>
          <SplitTitle as="h1" light="Check your" bold="inbox" className="mt-5 text-3xl text-ink" />
          <p className="mt-3 text-sm leading-relaxed text-smoke-300">
            We sent a confirmation link to <strong className="text-ink">{email}</strong>. Open it to activate your
            account, then sign in to set up your {role === 'startup' ? 'startup listing' : 'investor profile'}.
          </p>
          <Link to="/login" className="btn-primary mt-7 inline-flex rounded-full px-6 py-3 text-sm font-semibold">
            Go to sign in
          </Link>
        </div>
      </AuthShell>
    )

  return (
    <AuthShell aside={role ? asides[role] : undefined} wide={!role}>
      <AnimatePresence mode="wait">
        {!role ? (
          <motion.div key="choose" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}>
            <SplitTitle light="Join" bold="TharwaQa" className="text-center text-4xl text-ink" />
            <p className="mt-3 text-center text-smoke-300">How would you like to use the platform?</p>
            <div className="mt-10 grid gap-5 sm:grid-cols-2">
              {(Object.keys(roleCopy) as Role[]).map((r) => {
                const c = roleCopy[r]
                return (
                  <button
                    key={r}
                    type="button"
                    onClick={() => pickRole(r)}
                    className="frost-card glow-hover group rounded-3xl p-7 text-left"
                  >
                    <span className={`grid h-12 w-12 place-items-center rounded-2xl text-white ${r === 'investor' ? 'btn-primary' : 'btn-gold'}`}>
                      <c.icon size={22} />
                    </span>
                    <p className="mt-5 text-xl font-semibold text-ink">{c.title}</p>
                    <p className="mt-2 text-sm leading-relaxed text-smoke-300">{c.body}</p>
                    <ul className="mt-5 space-y-2">
                      {c.points.map((p) => (
                        <li key={p} className="flex items-center gap-2 text-sm text-smoke-100">
                          <Check size={15} className="text-emerald-600" /> {p}
                        </li>
                      ))}
                    </ul>
                    <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700">
                      Continue <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
                    </span>
                  </button>
                )
              })}
            </div>
            <p className="mt-8 text-center text-sm text-smoke-300">
              Already have an account?{' '}
              <Link to={next ? `/login?next=${encodeURIComponent(next)}` : '/login'} className="font-semibold text-brand-700 hover:underline">
                Sign in
              </Link>
            </p>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            onSubmit={submit}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            noValidate
          >
            <button
              type="button"
              onClick={() => setParams({})}
              className="inline-flex items-center gap-1 text-sm text-smoke-300 hover:text-brand-700"
            >
              <ArrowLeft size={15} /> Change account type
            </button>
            <SplitTitle
              light="Create your"
              bold={role === 'startup' ? 'Startup account' : 'Investor account'}
              className="mt-4 text-3xl text-ink"
            />
            <p className="mt-2 text-sm text-smoke-300">
              {role === 'startup'
                ? 'Next, you’ll build your listing. It goes live after our team and Shariah Board review it.'
                : 'Next, you’ll set your Shariah and impact preferences so we can personalise every opportunity.'}
            </p>

            <div className="mt-7 space-y-4">
              <Field label="Full name" id="name">
                <input id="name" required autoComplete="name" value={fullName} onChange={(e) => setFullName(e.target.value)} className="field" placeholder="Maryam Ahmed" />
              </Field>
              {role === 'startup' && (
                <Field label="Company name" id="org">
                  <input id="org" required value={organisation} onChange={(e) => setOrganisation(e.target.value)} className="field" placeholder="Your startup or SME" />
                </Field>
              )}
              <Field label="Email" id="email">
                <input id="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="field" placeholder="you@example.com" />
              </Field>
              <Field label="Mobile number" id="phone" optional>
                <input id="phone" type="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="field" placeholder="+974 5555 5555" />
              </Field>
              <Field label="Password" id="pw">
                <div className="relative">
                  <input
                    id="pw"
                    type={showPw ? 'text' : 'password'}
                    required
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="field pr-11"
                    placeholder="At least 8 characters"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-smoke-500 hover:text-brand-700"
                    aria-label={showPw ? 'Hide password' : 'Show password'}
                  >
                    {showPw ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
                {password && !pwOk && <p className="mt-1 text-xs text-gold-700">{8 - password.length} more characters needed</p>}
              </Field>
            </div>

            <fieldset className="mt-6 space-y-2.5 rounded-2xl bg-white/60 p-4">
              <legend className="sr-only">Agreements</legend>
              <Consent checked={consents.terms} onChange={(v) => setConsents((c) => ({ ...c, terms: v }))}>
                I accept the{' '}
                <Link to="/legal#terms" target="_blank" className="font-medium text-brand-700 underline">
                  Terms of Use
                </Link>
                .
              </Consent>
              <Consent checked={consents.data} onChange={(v) => setConsents((c) => ({ ...c, data: v }))}>
                I consent to TharwaQa using my preferences (including religious preferences) to personalise the platform, as set
                out in the{' '}
                <Link to="/legal#privacy" target="_blank" className="font-medium text-brand-700 underline">
                  Privacy Policy
                </Link>
                .
              </Consent>
              <Consent checked={consents.nonAdvisory} onChange={(v) => setConsents((c) => ({ ...c, nonAdvisory: v }))}>
                I understand TharwaQa is non-custodial and non-advisory: it doesn’t hold funds, execute investments or give
                personal financial advice.
              </Consent>
              <Consent checked={consents.shariah} onChange={(v) => setConsents((c) => ({ ...c, shariah: v }))}>
                I understand Shariah screenings reflect the{' '}
                <Link to="/legal#shariah" target="_blank" className="font-medium text-brand-700 underline">
                  TharwaQa Shariah Board’s interpretation
                </Link>
                , and scholars may differ.
              </Consent>
            </fieldset>

            {error && <p className="mt-4 rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}

            <button
              type="submit"
              disabled={busy || !fullName || !email || !password || (role === 'startup' && !organisation)}
              className="btn-primary mt-6 flex w-full items-center justify-center gap-2 rounded-full px-5 py-3.5 text-sm font-semibold"
            >
              {busy && <Spinner />} Create account
            </button>
            <p className="mt-5 text-center text-sm text-smoke-300">
              Already have an account?{' '}
              <Link to={next ? `/login?next=${encodeURIComponent(next)}` : '/login'} className="font-semibold text-brand-700 hover:underline">
                Sign in
              </Link>
            </p>
          </motion.form>
        )}
      </AnimatePresence>
    </AuthShell>
  )
}

export function Field({ label, id, optional, children }: { label: string; id: string; optional?: boolean; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="field-label">
        {label} {optional && <span className="font-normal text-smoke-500">(optional)</span>}
      </label>
      {children}
    </div>
  )
}

function Consent({ checked, onChange, children }: { checked: boolean; onChange: (v: boolean) => void; children: React.ReactNode }) {
  return (
    <label className="flex cursor-pointer items-start gap-2.5 text-[13px] leading-snug text-smoke-100">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 accent-brand-700" />
      <span>{children}</span>
    </label>
  )
}
