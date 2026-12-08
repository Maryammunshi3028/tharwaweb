import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'
import {
  SlidersHorizontal,
  ShieldCheck,
  Sparkles,
  LineChart,
  BookOpen,
  HeartPulse,
  Lightbulb,
  Users,
  Landmark,
  Leaf,
  GraduationCap,
  Building2,
  Stethoscope,
  Moon,
  ArrowRight,
} from 'lucide-react'
import SplitPageHero from '../components/SplitPageHero'
import Reveal from '../components/Reveal'
import GradientBlobs from '../components/GradientBlobs'
import ParallaxLayer from '../components/ParallaxLayer'
import MagneticButton from '../components/MagneticButton'
import { useWaitlist } from '../context/WaitlistContext'

const steps = [
  {
    icon: SlidersHorizontal,
    title: 'Set your profile',
    copy: 'Tell us your risk tolerance, liquidity needs, and Sharia tolerance once. Everything downstream adapts to it — no generic one-size portfolio.',
  },
  {
    icon: ShieldCheck,
    title: 'Get screened, transparently',
    copy: 'Every opportunity passes an automated + scholar-certified Sharia screening engine — and you see exactly why each one is halal, not just a badge.',
  },
  {
    icon: Sparkles,
    title: 'Get a personalized allocation',
    copy: 'Our AI portfolio assistant proposes a mix across SMEs, fractional real estate, and sukuk — explained in plain language, not jargon.',
  },
  {
    icon: LineChart,
    title: 'Track everything, live',
    copy: 'Portfolio growth, ethical score, impact score, and diversification — one dashboard, updated in real time as Phase 2 activates.',
  },
]

const pillars = [
  {
    key: 'din',
    arabic: 'حِفْظ الدِّين',
    name: 'Ḥifẓ al-Dīn',
    label: 'Preservation of Religion',
    icon: BookOpen,
    bgIcon: Moon,
    example: 'Sharia-certified sukuk funds',

    copy: 'Every opportunity is screened against Islamic principles before it ever reaches an investor.',
  },
  {
    key: 'nafs',
    arabic: 'حِفْظ النَّفْس',
    name: 'Ḥifẓ al-Nafs',
    label: 'Preservation of Life',
    icon: HeartPulse,
    bgIcon: Stethoscope,
    example: 'Community healthcare & clinics',

    copy: 'We filter out ventures that endanger health, safety, or wellbeing.',
  },
  {
    key: 'aql',
    arabic: 'حِفْظ العَقْل',
    name: 'Ḥifẓ al-ʿAql',
    label: 'Preservation of Intellect',
    icon: Lightbulb,
    bgIcon: GraduationCap,
    example: 'EdTech & local learning centers',

    copy: 'Every allocation comes with a plain-language explanation, building financial literacy alongside your portfolio.',
  },
  {
    key: 'nasl',
    arabic: 'حِفْظ النَّسْل',
    name: 'Ḥifẓ al-Nasl',
    label: 'Preservation of Family',
    icon: Users,
    bgIcon: Building2,
    example: 'Family-run retail & logistics SMEs',

    copy: 'Community-oriented, family-strengthening ventures are prioritized in every screening pass.',
  },
  {
    key: 'mal',
    arabic: 'حِفْظ المَال',
    name: 'Ḥifẓ al-Māl',
    label: 'Preservation of Wealth',
    icon: Landmark,
    bgIcon: Leaf,
    example: 'Agritech & sustainable farming',

    copy: 'No speculation, no interest — every structure is asset-backed and transparently reported.',
  },
]

export default function HowItWorks() {
  const timelineRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: timelineRef, offset: ['start 70%', 'end 60%'] })
  const lineHeight = useTransform(scrollYProgress, [0, 1], ['0%', '100%'])
  const { openWaitlist } = useWaitlist()

  return (
    <>
      <SplitPageHero
        eyebrow="The process"
        title="From first profile to first return."
        description="No jargon, no black box. Here's exactly what happens between opening the app and owning a fraction of something real."
      />

      <section className="relative pt-8 pb-24 lg:pt-10 lg:pb-32">
        <ParallaxLayer speed={25}>
          <GradientBlobs variant="dense" />
        </ParallaxLayer>

        <div className="mx-auto max-w-4xl px-6 lg:px-10">
          <div ref={timelineRef} className="relative">
            <div className="absolute left-6 top-2 bottom-2 w-px bg-white/75 lg:left-1/2" />
            <motion.div
              className="absolute left-6 top-2 w-px bg-gradient-to-b from-gold-400 to-blue-400 lg:left-1/2"
              style={{ height: lineHeight }}
            />

            <div className="space-y-12">
              {steps.map((step, i) => (
                <Reveal key={step.title} delay={0.05}>
                  <div
                    className={`relative flex flex-col gap-6 pl-16 lg:flex-row lg:items-center lg:gap-12 lg:pl-0 ${
                      i % 2 === 1 ? 'lg:flex-row-reverse' : ''
                    }`}
                  >
                    <div className="absolute left-0 top-0 grid h-12 w-12 place-items-center rounded-2xl border border-gold-400/40 bg-navy-900 text-gold-300 shadow-lg shadow-brand-700/20 lg:static lg:mx-auto lg:shrink-0">
                      <step.icon size={20} />
                    </div>
                    <div className="gradient-card glow-ambient flex-1 rounded-2xl p-6 lg:p-7">
                      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-gold-300">
                        Step {i + 1}
                      </p>
                      <h3 className="mt-2 text-xl font-semibold text-ink">{step.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-smoke-300">{step.copy}</p>
                    </div>
                    <div className="hidden flex-1 lg:block" />
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden border-t border-brand-900/8 py-24 lg:py-32">
        <div className="mesh-bg absolute inset-0 -z-20 opacity-50" />
        <ParallaxLayer speed={25}>
          <GradientBlobs variant="vivid" />
        </ParallaxLayer>

        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <Reveal className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-300">
              Ethics &amp; impact
            </p>
            <h2 className="mt-4 text-4xl font-semibold lg:text-5xl">
              What we won't compromise on.
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-smoke-100/80">
              Every opportunity is filtered through Maqasid al-Shariah — five higher objectives of
              Islamic law — each paired with the kind of real-economy sector it opens the door to.
            </p>
          </Reveal>

          <div className="mt-16 grid gap-6 lg:grid-cols-2">
            {pillars.map((pillar, i) => (
              <Reveal key={pillar.key} delay={(i % 2) * 0.08} className={i === pillars.length - 1 ? 'lg:col-span-2' : ''}>
                <div
                  className={`glow-ambient relative overflow-hidden rounded-3xl gradient-card p-8`}
                >
                  <pillar.bgIcon
                    size={180}
                    strokeWidth={1}
                    className="pointer-events-none absolute -right-8 -bottom-8 text-brand-700/[0.06]"
                  />
                  <div className="relative">
                    <div className="flex items-center gap-3">
                      <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-100 text-brand-700">
                        <pillar.icon size={20} />
                      </span>
                      <div>
                        <p dir="rtl" className="font-display text-lg text-gold-200">
                          {pillar.arabic}
                        </p>
                        <p className="text-sm text-smoke-100/70">{pillar.name}</p>
                      </div>
                    </div>
                    <h3 className="mt-5 text-lg font-semibold text-ink">{pillar.label}</h3>
                    <p className="mt-2 max-w-md text-sm leading-relaxed text-smoke-100/80">{pillar.copy}</p>
                    <span className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-brand-900/16 bg-white/70 px-3 py-1.5 text-xs font-medium text-smoke-100/85 backdrop-blur">
                      Example: {pillar.example}
                    </span>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal delay={0.2} className="mt-16 flex justify-center">
            <MagneticButton
              onClick={() => openWaitlist()}
              strength={0.3}
              className="inline-flex items-center gap-2 rounded-full btn-primary px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-brand-700/20"
            >
              Get started <ArrowRight size={16} />
            </MagneticButton>
          </Reveal>
        </div>
      </section>
    </>
  )
}
