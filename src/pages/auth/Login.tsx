import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Building2, Eye, EyeOff, ShieldCheck, TrendingUp } from 'lucide-react'
import AuthShell from '../../components/platform/AuthShell'
import { SplitTitle, Spinner } from '../../components/platform/ui'
import { api, DEMO_ACCOUNTS, isDemoMode } from '../../lib/api'
import { homeFor, useAuth } from '../../context/AuthContext'
import { useDocumentTitle } from '../../lib/hooks'
import { Field } from './SignUp'

export default function Login() {
  useDocumentTitle('Sign in')
  const [params] = useSearchParams()
  const next = params.get('next')
  const navigate = useNavigate()
  const { profile, loading } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [submitted, setSubmitted] = useState(false)

  // Once signed in and the profile has loaded, route to the right place.
  useEffect(() => {
    if (loading || !profile) return
    if (!submitted && !next) {
      navigate(homeFor(profile), { replace: true })
      return
    }
    const safeNext = next && next.startsWith('/') && !next.startsWith('//') ? next : null
    navigate(profile.onboarded && safeNext ? safeNext : homeFor(profile), { replace: true })
  }, [profile, loading, submitted, next, navigate])

  const signIn = async (e?: FormEvent, creds?: { email: string; password: string }) => {
    e?.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await api.signIn(creds?.email ?? email, creds?.password ?? password)
      setSubmitted(true)
    } catch (err) {
      setError((err as Error).message)
      setBusy(false)
    }
  }

  return (
    <AuthShell>
      <form onSubmit={signIn} noValidate>
        <SplitTitle light="Welcome" bold="back" className="text-4xl text-ink" />
        <p className="mt-2 text-sm text-smoke-300">Sign in to your investor or startup account.</p>

        <div className="mt-8 space-y-4">
          <Field label="Email" id="email">
            <input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="field" placeholder="you@example.com" />
          </Field>
          <Field label="Password" id="pw">
            <div className="relative">
              <input
                id="pw"
                type={showPw ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="field pr-11"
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
            <div className="mt-2 text-right">
              <Link to="/forgot-password" className="text-xs font-medium text-brand-700 hover:underline">
                Forgot password?
              </Link>
            </div>
          </Field>
        </div>

        {error && <p className="mt-4 rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}

        <button
          type="submit"
          disabled={busy || !email || !password}
          className="btn-primary mt-6 flex w-full items-center justify-center gap-2 rounded-full px-5 py-3.5 text-sm font-semibold"
        >
          {busy && <Spinner />} Sign in
        </button>

        <p className="mt-5 text-center text-sm text-smoke-300">
          New to TharwaQa?{' '}
          <Link to="/signup" className="font-semibold text-brand-700 hover:underline">
            Create an account
          </Link>
        </p>
      </form>

      {isDemoMode && (
        <div className="mt-10 rounded-3xl border border-dashed border-brand-500/30 bg-white/50 p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-smoke-500">Explore with a demo account</p>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            <button
              type="button"
              disabled={busy}
              onClick={() => signIn(undefined, DEMO_ACCOUNTS.investor)}
              className="btn-ghost flex items-center gap-2 rounded-2xl px-4 py-3 text-left text-sm font-medium"
            >
              <TrendingUp size={16} /> Demo investor
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => signIn(undefined, DEMO_ACCOUNTS.startup)}
              className="btn-ghost flex items-center gap-2 rounded-2xl px-4 py-3 text-left text-sm font-medium"
            >
              <Building2 size={16} /> Demo startup
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => signIn(undefined, DEMO_ACCOUNTS.admin)}
              className="btn-ghost flex items-center gap-2 rounded-2xl px-4 py-3 text-left text-sm font-medium"
            >
              <ShieldCheck size={16} /> Demo admin
            </button>
          </div>
        </div>
      )}
    </AuthShell>
  )
}
