import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, KeyRound, MailCheck } from 'lucide-react'
import AuthShell from '../../components/platform/AuthShell'
import { SplitTitle, Spinner } from '../../components/platform/ui'
import { api, isDemoMode } from '../../lib/api'
import { homeFor, useAuth } from '../../context/AuthContext'
import { useDocumentTitle } from '../../lib/hooks'
import { Field } from './SignUp'

/** Step 1: ask for the email and send a reset link. */
export function ForgotPassword() {
  useDocumentTitle('Reset your password')
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError('Enter the email you signed up with.')
    setBusy(true)
    setError(null)
    try {
      await api.requestPasswordReset(email)
      setSent(true)
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  if (sent)
    return (
      <AuthShell>
        <div className="frost-card rounded-3xl p-8 text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-brand-100 text-brand-700">
            <MailCheck size={26} />
          </span>
          <SplitTitle as="h1" light="Check your" bold="inbox" className="mt-5 text-3xl text-ink" />
          <p className="mt-3 text-sm leading-relaxed text-smoke-300">
            If <strong className="text-ink">{email.trim()}</strong> has a TharwaQa account, we’ve sent it a link to choose a new
            password. It can take a minute or two — check your spam folder too.
          </p>
          {isDemoMode && (
            <p className="mt-4 rounded-xl bg-gold-100 px-3 py-2 text-xs text-gold-700">
              Demo mode can’t send emails. Connect Supabase to use password reset.
            </p>
          )}
          <Link to="/login" className="btn-primary mt-7 inline-flex rounded-full px-6 py-3 text-sm font-semibold">
            Back to sign in
          </Link>
        </div>
      </AuthShell>
    )

  return (
    <AuthShell>
      <form onSubmit={submit} noValidate>
        <SplitTitle light="Forgot your" bold="password?" className="text-4xl text-ink" />
        <p className="mt-2 text-sm text-smoke-300">Enter your email and we’ll send you a link to choose a new one.</p>
        <div className="mt-8">
          <Field label="Email" id="email">
            <input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="field"
              placeholder="you@example.com"
            />
          </Field>
        </div>
        {error && <p className="mt-4 rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}
        <button
          type="submit"
          disabled={busy || !email}
          className="btn-primary mt-6 flex w-full items-center justify-center gap-2 rounded-full px-5 py-3.5 text-sm font-semibold"
        >
          {busy && <Spinner />} Send reset link
        </button>
        <p className="mt-5 text-center text-sm text-smoke-300">
          Remembered it?{' '}
          <Link to="/login" className="font-semibold text-brand-700 hover:underline">
            Sign in
          </Link>
        </p>
      </form>
    </AuthShell>
  )
}

/** Step 2: the email link lands here, already signed in for this one purpose. */
export function ResetPassword() {
  useDocumentTitle('Choose a new password')
  const { session, profile, loading } = useAuth()
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (password.length < 8) return setError('Use at least 8 characters.')
    if (password !== confirm) return setError('The two passwords don’t match.')
    setBusy(true)
    setError(null)
    try {
      await api.updatePassword(password)
      navigate(homeFor(profile), { replace: true })
    } catch (err) {
      setError((err as Error).message)
      setBusy(false)
    }
  }

  if (loading)
    return (
      <AuthShell>
        <div className="grid place-items-center py-16 text-brand-700">
          <Spinner className="h-6 w-6" />
        </div>
      </AuthShell>
    )

  if (!session)
    return (
      <AuthShell>
        <div className="frost-card rounded-3xl p-8 text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-gold-100 text-gold-700">
            <KeyRound size={26} />
          </span>
          <SplitTitle as="h1" light="Link" bold="expired" className="mt-5 text-3xl text-ink" />
          <p className="mt-3 text-sm leading-relaxed text-smoke-300">
            This reset link has expired or was already used. Request a new one and use it within an hour.
          </p>
          <Link to="/forgot-password" className="btn-primary mt-7 inline-flex rounded-full px-6 py-3 text-sm font-semibold">
            Send a new link
          </Link>
        </div>
      </AuthShell>
    )

  return (
    <AuthShell>
      <form onSubmit={submit} noValidate>
        <SplitTitle light="Choose a new" bold="password" className="text-4xl text-ink" />
        <p className="mt-2 text-sm text-smoke-300">
          For <strong className="text-ink">{session.email}</strong>. You’ll be signed in straight after.
        </p>
        <div className="mt-8 space-y-4">
          <Field label="New password" id="pw">
            <div className="relative">
              <input
                id="pw"
                type={show ? 'text' : 'password'}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="field pr-11"
                placeholder="At least 8 characters"
              />
              <button
                type="button"
                onClick={() => setShow((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-smoke-500 hover:text-brand-700"
                aria-label={show ? 'Hide password' : 'Show password'}
              >
                {show ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </Field>
          <Field label="Type it again" id="pw2">
            <input
              id="pw2"
              type={show ? 'text' : 'password'}
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className="field"
            />
          </Field>
        </div>
        {error && <p className="mt-4 rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}
        <button
          type="submit"
          disabled={busy || !password || !confirm}
          className="btn-primary mt-6 flex w-full items-center justify-center gap-2 rounded-full px-5 py-3.5 text-sm font-semibold"
        >
          {busy && <Spinner />} Save new password
        </button>
      </form>
    </AuthShell>
  )
}
