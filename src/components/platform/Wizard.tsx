import type { ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowLeft, ArrowRight, Check } from 'lucide-react'
import { Spinner } from './ui'

interface Props {
  steps: string[]
  current: number
  onBack: () => void
  onNext: () => void
  nextLabel?: string
  canNext?: boolean
  busy?: boolean
  extraAction?: ReactNode
  error?: string | null
  children: ReactNode
}

export default function Wizard({ steps, current, onBack, onNext, nextLabel, canNext = true, busy, extraAction, error, children }: Props) {
  const last = current === steps.length - 1
  return (
    <div>
      {/* progress */}
      <ol className="flex items-center gap-2" aria-label="Progress">
        {steps.map((s, i) => (
          <li key={s} className="flex flex-1 flex-col gap-2">
            <span className={`h-1.5 rounded-full transition-colors duration-500 ${i <= current ? 'bg-gradient-to-r from-brand-700 to-brand-300' : 'bg-brand-900/10'}`} />
            <span className={`hidden text-[11px] sm:block ${i === current ? 'font-semibold text-brand-800' : 'text-smoke-500'}`}>
              {i < current && <Check size={11} className="mr-0.5 inline" />}
              {s}
            </span>
          </li>
        ))}
      </ol>
      <p className="mt-4 text-xs font-medium text-smoke-500 sm:hidden">
        Step {current + 1} of {steps.length} · {steps[current]}
      </p>

      <div className="frost-card mt-6 rounded-3xl p-6 sm:p-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={current}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          >
            {children}
          </motion.div>
        </AnimatePresence>

        {error && <p className="mt-6 rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-brand-900/8 pt-6">
          <button
            type="button"
            onClick={onBack}
            disabled={current === 0 || busy}
            className="inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-sm font-medium text-smoke-300 hover:text-brand-700 disabled:opacity-0"
          >
            <ArrowLeft size={15} /> Back
          </button>
          <div className="flex flex-wrap items-center gap-3">
            {extraAction}
            <button
              type="button"
              onClick={onNext}
              disabled={!canNext || busy}
              className="btn-primary inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold"
            >
              {busy && <Spinner />}
              {nextLabel ?? (last ? 'Finish' : 'Continue')}
              {!busy && !last && <ArrowRight size={15} />}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export function StepIntro({ title, bold, children }: { title: string; bold: string; children?: ReactNode }) {
  return (
    <div className="mb-7">
      <h2 className="title-split text-2xl text-ink sm:text-3xl">
        {title} <b>{bold}</b>
      </h2>
      {children && <p className="mt-2 max-w-2xl text-sm leading-relaxed text-smoke-300">{children}</p>}
    </div>
  )
}

/** Large selectable option card used for single/multi choice questions. */
export function OptionCard({
  selected,
  onClick,
  title,
  description,
  children,
  multi = false,
}: {
  selected: boolean
  onClick: () => void
  title: ReactNode
  description?: ReactNode
  children?: ReactNode
  multi?: boolean
}) {
  return (
    <button
      type="button"
      role={multi ? 'checkbox' : 'radio'}
      aria-checked={selected}
      onClick={onClick}
      className={`relative w-full rounded-2xl border p-4 text-left transition ${
        selected ? 'border-brand-600 bg-brand-50 shadow-[0_0_0_3px_rgba(74,103,173,0.15)]' : 'border-brand-900/10 bg-white/70 hover:border-brand-400'
      }`}
    >
      <span
        className={`absolute right-4 top-4 grid h-5 w-5 place-items-center ${multi ? 'rounded-md' : 'rounded-full'} border transition ${
          selected ? 'border-brand-700 bg-brand-700 text-white' : 'border-brand-900/20 bg-white'
        }`}
      >
        {selected && <Check size={12} />}
      </span>
      {children}
      <span className="block pr-8 text-sm font-semibold text-ink">{title}</span>
      {description && <span className="mt-1 block pr-6 text-xs leading-relaxed text-smoke-300">{description}</span>}
    </button>
  )
}
