import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import {
  Sparkles,
  ShieldCheck,
  LineChart,
  Building2,
  FileCheck2,
  Users2,
  ArrowRight,
} from 'lucide-react'
import Reveal from '../components/Reveal'
import GradientBlobs from '../components/GradientBlobs'
import ParallaxLayer from '../components/ParallaxLayer'
import MagneticButton from '../components/MagneticButton'
import ConnectionGraphic from '../components/ConnectionGraphic'
import { useWaitlist } from '../context/WaitlistContext'

const tabs = [
  {
    key: 'investors',
    label: 'For young investors',
    eyebrow: 'Investors',
    heading: 'Meet the businesses building Qatar.',
    copy: 'Browse vetted local SMEs, community projects, and sukuk across agritech, marine support, and community giving — every match explained, screened, and tracked.',
    points: [
      { icon: Sparkles, text: 'Personalized matches based on your risk tolerance and values' },
      { icon: ShieldCheck, text: 'Transparent Sharia screening — see exactly why each opportunity is halal' },
      { icon: LineChart, text: 'Real-time dashboard tracking financial return and community impact side by side' },
    ],
    cta: { label: 'Register as an investor', role: 'investor' as const },
  },
  {
    key: 'smes',
    label: 'For local SMEs',
    eyebrow: 'SMEs & community projects',
    heading: 'Capital that doesn’t ask for collateral you don’t have.',
    copy: 'Skip interest-based loans and bank paperwork. Reach a pool of ethical, community-focused investors who want to fund businesses like yours.',
    points: [
      { icon: Building2, text: 'Structured Sharia-compliant financing — murabaha, salam, and ijara models' },
      { icon: FileCheck2, text: 'Tharwa handles documentation, Sharia certification, and investor coordination' },
      { icon: Users2, text: 'Gain long-term community supporters, not just a one-time capital injection' },
    ],
    cta: { label: 'Register your SME', role: 'sme' as const },
  },
] as const

export default function Audience() {
  const [tab, setTab] = useState<(typeof tabs)[number]['key']>('investors')
  const current = tabs.find((t) => t.key === tab)!
  const { openWaitlist } = useWaitlist()

  return (
    <section id="audience" className="relative overflow-hidden border-t border-white/5 py-28 lg:py-36">
      <ParallaxLayer speed={35}>
        <GradientBlobs variant="section" />
      </ParallaxLayer>

      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <Reveal className="mx-auto max-w-2xl text-center">
          <ConnectionGraphic className="mx-auto mb-4 h-28 w-full max-w-xs" />
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-300">
            One platform, two sides of the same economy
          </p>
          <h2 className="mt-4 text-4xl font-semibold lg:text-5xl">
            We connect the people with capital to the businesses that need it.
          </h2>
        </Reveal>

        <Reveal delay={0.1} className="glass-panel mx-auto mt-12 flex w-fit gap-1 rounded-full p-1">
          {tabs.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={`relative rounded-full px-5 py-2.5 text-sm font-medium transition-colors ${
                tab === t.key ? 'text-navy-950' : 'text-smoke-100/80 hover:text-smoke-100'
              }`}
            >
              {tab === t.key && (
                <motion.span
                  layoutId="audience-pill"
                  className="absolute inset-0 rounded-full bg-gradient-to-r from-gold-500 to-gold-300"
                  transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                />
              )}
              <span className="relative z-10">{t.label}</span>
            </button>
          ))}
        </Reveal>

        <div className="relative mt-14">
          <AnimatePresence mode="wait">
            <motion.div
              key={current.key}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="gradient-card grid gap-12 rounded-3xl p-8 lg:grid-cols-[1fr_1fr] lg:p-14"
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-gold-300">
                  {current.eyebrow}
                </p>
                <h3 className="mt-4 text-3xl font-semibold leading-tight lg:text-4xl">
                  {current.heading}
                </h3>
                <p className="mt-5 max-w-md text-base leading-relaxed text-smoke-100/80">
                  {current.copy}
                </p>
                <MagneticButton
                  onClick={() => openWaitlist(current.cta.role)}
                  className="mt-8 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-gold-500 to-gold-300 px-6 py-3 text-sm font-semibold text-navy-950 shadow-lg shadow-gold-500/20"
                  strength={0.3}
                >
                  {current.cta.label} <ArrowRight size={16} />
                </MagneticButton>
              </div>

              <div className="space-y-4">
                {current.points.map((point) => (
                  <div
                    key={point.text}
                    className="glass-panel glow-hover flex items-start gap-4 rounded-2xl p-5"
                  >
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-blue-400/10 text-blue-300">
                      <point.icon size={18} />
                    </span>
                    <p className="pt-1.5 text-sm leading-relaxed text-smoke-100/85">{point.text}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}
