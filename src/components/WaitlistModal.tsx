import { useEffect, useState, type FormEvent } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { X, CheckCircle2, ArrowRight, AlertCircle } from 'lucide-react'
import { useWaitlist, type WaitlistRole } from '../context/WaitlistContext'
import { supabase, supabaseConfigured } from '../lib/supabase'
import MagneticButton from './MagneticButton'

const roles: { key: WaitlistRole; label: string }[] = [
  { key: 'investor', label: 'Interested investor' },
  { key: 'sme', label: 'SME / Startup' },
]

type Status = 'idle' | 'submitting' | 'success' | 'error'

export default function WaitlistModal() {
  const { isOpen, defaultRole, closeWaitlist } = useWaitlist()
  const [role, setRole] = useState<WaitlistRole>(defaultRole)
  const [name, setName] = useState('')
  const [contact, setContact] = useState('')
  const [company, setCompany] = useState('')
  const [status, setStatus] = useState<Status>('idle')

  useEffect(() => {
    if (isOpen) setRole(defaultRole)
  }, [isOpen, defaultRole])

  useEffect(() => {
    if (!isOpen) return
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeWaitlist()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [isOpen, closeWaitlist])

  function resetAndClose() {
    closeWaitlist()
    setTimeout(() => {
      setStatus('idle')
      setName('')
      setContact('')
      setCompany('')
    }, 300)
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setStatus('submitting')

    if (!supabaseConfigured) {
      // eslint-disable-next-line no-console
      console.warn('[waitlist] Supabase not configured — submission logged locally only:', {
        name,
        contact,
        company,
        role,
      })
      setStatus('error')
      return
    }

    const { error } = await supabase.from('waitlist_signups').insert({
      name,
      contact,
      company: company || null,
      role,
    })

    if (error) {
      // eslint-disable-next-line no-console
      console.error('[waitlist] Supabase insert failed:', error.message)
      setStatus('error')
      return
    }

    setStatus('success')
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[80] flex items-center justify-center p-4"
        >
          <div className="absolute inset-0 bg-navy-950/80 backdrop-blur-sm" onClick={resetAndClose} />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="waitlist-modal-title"
            className="glass-panel relative w-full max-w-md rounded-3xl p-6 shadow-2xl shadow-black/50 sm:p-8"
          >
            <button
              type="button"
              onClick={resetAndClose}
              aria-label="Close"
              className="absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-full text-smoke-300 transition-colors hover:bg-white/10 hover:text-smoke-100"
            >
              <X size={18} />
            </button>

            <AnimatePresence mode="wait">
              {status === 'success' ? (
                <motion.div
                  key="success"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center gap-3 py-6 text-center"
                >
                  <CheckCircle2 size={40} className="text-emerald-400" />
                  <p id="waitlist-modal-title" className="text-lg font-semibold text-[#f3f1ea]">
                    You're on the list.
                  </p>
                  <p className="max-w-xs text-sm text-smoke-300">
                    We'll reach out at {contact} as Phase 1 onboarding opens. Ahlan wa sahlan.
                  </p>
                  <button
                    type="button"
                    onClick={resetAndClose}
                    className="mt-2 text-sm font-semibold text-gold-300 hover:text-gold-200"
                  >
                    Close
                  </button>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onSubmit={handleSubmit}
                  className="text-left"
                >
                  <h2 id="waitlist-modal-title" className="text-xl font-semibold text-[#f3f1ea]">
                    Join the waitlist
                  </h2>
                  <p className="mt-1.5 text-sm text-smoke-300">
                    A few details and you're in — early access opens as Phase 1 onboarding begins.
                  </p>

                  <div className="mt-5 flex gap-2">
                    {roles.map((r) => (
                      <button
                        key={r.key}
                        type="button"
                        onClick={() => setRole(r.key)}
                        className={`flex-1 rounded-full border px-3 py-2 text-xs font-medium transition-colors ${
                          role === r.key
                            ? 'border-gold-400/50 bg-gold-500/15 text-gold-300'
                            : 'border-white/10 text-smoke-100/70 hover:border-white/25'
                        }`}
                      >
                        {r.label}
                      </button>
                    ))}
                  </div>

                  <div className="mt-5 space-y-3">
                    <div>
                      <label htmlFor="wl-name" className="sr-only">
                        Full name
                      </label>
                      <input
                        id="wl-name"
                        type="text"
                        required
                        placeholder="Full name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full rounded-xl border border-white/10 bg-navy-950/60 px-4 py-3 text-sm text-smoke-100 placeholder:text-smoke-500 focus:border-gold-400/50 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="wl-contact" className="sr-only">
                        Email or phone number
                      </label>
                      <input
                        id="wl-contact"
                        type="text"
                        required
                        placeholder="Email or phone number"
                        value={contact}
                        onChange={(e) => setContact(e.target.value)}
                        className="w-full rounded-xl border border-white/10 bg-navy-950/60 px-4 py-3 text-sm text-smoke-100 placeholder:text-smoke-500 focus:border-gold-400/50 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="wl-company" className="sr-only">
                        Company name
                      </label>
                      <input
                        id="wl-company"
                        type="text"
                        required={role === 'sme'}
                        placeholder={role === 'sme' ? 'Business name' : 'Company / organization (optional)'}
                        value={company}
                        onChange={(e) => setCompany(e.target.value)}
                        className="w-full rounded-xl border border-white/10 bg-navy-950/60 px-4 py-3 text-sm text-smoke-100 placeholder:text-smoke-500 focus:border-gold-400/50 focus:outline-none"
                      />
                    </div>
                  </div>

                  {status === 'error' && (
                    <p className="mt-3 flex items-start gap-2 rounded-xl border border-red-400/20 bg-red-400/10 px-3 py-2.5 text-xs text-red-200">
                      <AlertCircle size={14} className="mt-0.5 shrink-0" />
                      Couldn't save your submission right now — please try again in a moment, or
                      email tharwacapitalreach@gmail.com directly.
                    </p>
                  )}

                  <MagneticButton
                    type="submit"
                    strength={0.15}
                    disabled={status === 'submitting'}
                    className="group mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-gold-500 to-gold-300 px-6 py-3.5 text-sm font-semibold text-navy-950 shadow-lg shadow-gold-500/20 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {status === 'submitting' ? 'Submitting…' : 'Join the waitlist'}
                    {status !== 'submitting' && (
                      <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
                    )}
                  </MagneticButton>
                  <p className="mt-3 text-center text-xs text-smoke-500">
                    No spam, no obligation. Just an early seat when Phase 1 onboarding opens.
                  </p>
                </motion.form>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
