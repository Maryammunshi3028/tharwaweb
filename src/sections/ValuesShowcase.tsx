import { useEffect, useRef, useState } from 'react'
import { BookOpen, HeartPulse, Lightbulb, Users, Landmark } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import Reveal from '../components/Reveal'
import GradientBlobs from '../components/GradientBlobs'
import ParallaxLayer from '../components/ParallaxLayer'

const pillars = [
  {
    key: 'din',
    arabic: 'حِفْظ الدِّين',
    name: 'Ḥifẓ al-Dīn',
    label: 'Preservation of Religion',
    icon: BookOpen,
    copy: 'Every opportunity is screened against Islamic principles before it ever reaches an investor — compliance isn’t a label added at the end.',
  },
  {
    key: 'nafs',
    arabic: 'حِفْظ النَّفْس',
    name: 'Ḥifẓ al-Nafs',
    label: 'Preservation of Life',
    icon: HeartPulse,
    copy: 'We filter out ventures that endanger health, safety, or wellbeing — capital should protect life, not put it at risk.',
  },
  {
    key: 'aql',
    arabic: 'حِفْظ العَقْل',
    name: 'Ḥifẓ al-ʿAql',
    label: 'Preservation of Intellect',
    icon: Lightbulb,
    copy: 'Every allocation comes with a plain-language explanation of why it’s halal, building financial literacy alongside your portfolio.',
  },
  {
    key: 'nasl',
    arabic: 'حِفْظ النَّسْل',
    name: 'Ḥifẓ al-Nasl',
    label: 'Preservation of Family',
    icon: Users,
    copy: 'Community-oriented and family-strengthening ventures are prioritized — wealth-building that supports the next generation.',
  },
  {
    key: 'mal',
    arabic: 'حِفْظ المَال',
    name: 'Ḥifẓ al-Māl',
    label: 'Preservation of Wealth',
    icon: Landmark,
    copy: 'No speculation, no interest. Every structure is asset-backed and transparently reported, so wealth is protected, not gambled.',
  },
]

const RADIUS = 200

export default function ValuesShowcase() {
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)
  const reduced = useReducedMotionQuery()

  useEffect(() => {
    if (paused || reduced) return
    const id = setInterval(() => setActive((v) => (v + 1) % pillars.length), 4200)
    return () => clearInterval(id)
  }, [paused, reduced])

  const active_pillar = pillars[active]

  return (
    <section className="relative overflow-hidden border-t border-brand-900/8 py-28 lg:py-36">
      <ParallaxLayer speed={35}>
        <GradientBlobs variant="section" />
      </ParallaxLayer>

      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-gold-300">
            Our screening framework
          </p>
          <h2 className="mt-4 text-4xl font-semibold lg:text-5xl">
            Five pillars filter every opportunity.
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-smoke-100/80">
            We sort investments through Maqasid al-Shariah — the higher objectives of Islamic law —
            before anything reaches your portfolio.
          </p>
        </Reveal>

        <div
          className="mt-20 grid items-center gap-14 lg:grid-cols-[1fr_1.1fr] lg:gap-6"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          {/* 3D ring */}
          <div className="relative mx-auto h-[340px] w-full max-w-sm" style={{ perspective: '1400px' }}>
            <div
              className="absolute left-1/2 top-1/2 h-0 w-0"
              style={{
                transformStyle: 'preserve-3d',
                transform: `translate(-50%, -50%) rotateY(${-active * (360 / pillars.length)}deg)`,
                transition: reduced ? 'none' : 'transform 0.9s cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            >
              {pillars.map((pillar, i) => {
                const angle = (360 / pillars.length) * i
                const isActive = i === active
                const Icon = pillar.icon
                return (
                  <button
                    key={pillar.key}
                    type="button"
                    onClick={() => setActive(i)}
                    style={{
                      transform: `rotateY(${angle}deg) translateZ(${RADIUS}px)`,
                      transformStyle: 'preserve-3d',
                    }}
                    className="absolute -left-16 -top-16 grid h-32 w-32 place-items-center rounded-3xl border backdrop-blur transition-colors"
                    aria-label={pillar.name}
                  >
                    <span
                      style={{ transform: `rotateY(${-angle + active * (360 / pillars.length)}deg)` }}
                      className={`grid h-full w-full place-items-center rounded-3xl border transition-all duration-500 ${
                        isActive
                          ? 'border-gold-400/50 bg-gradient-to-br from-navy-700 to-navy-900 shadow-2xl shadow-brand-700/20'
                          : 'border-brand-900/10 bg-navy-900/70 opacity-50'
                      }`}
                    >
                      <Icon size={30} className={isActive ? 'text-gold-300' : 'text-smoke-300'} />
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Description panel */}
          <div className="relative min-h-[220px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={active_pillar.key}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              >
                <p dir="rtl" className="font-display text-3xl text-gold-300">
                  {active_pillar.arabic}
                </p>
                <h3 className="mt-3 text-2xl font-semibold text-ink">{active_pillar.name}</h3>
                <p className="mt-1 text-sm uppercase tracking-[0.1em] text-blue-300">
                  {active_pillar.label}
                </p>
                <p className="mt-5 max-w-md text-base leading-relaxed text-smoke-100/85">
                  {active_pillar.copy}
                </p>
              </motion.div>
            </AnimatePresence>

            <div className="mt-8 flex gap-2">
              {pillars.map((pillar, i) => (
                <button
                  key={pillar.key}
                  type="button"
                  onClick={() => setActive(i)}
                  aria-label={`Show ${pillar.name}`}
                  className={`h-1.5 rounded-full transition-all ${
                    i === active ? 'w-8 bg-gold-400' : 'w-3 bg-white/85'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function useReducedMotionQuery() {
  const ref = useRef(
    typeof window !== 'undefined' ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : false,
  )
  const [value, setValue] = useState(ref.current)
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const handler = () => setValue(mq.matches)
    mq.addEventListener('change', handler)
    return () => mq.removeEventListener('change', handler)
  }, [])
  return value
}
