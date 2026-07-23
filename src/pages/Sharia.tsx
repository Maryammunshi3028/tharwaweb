import { ShieldCheck, FileCheck2, BookOpenCheck, Landmark, Search, RefreshCcw, ClipboardCheck, PieChart, Scale, BadgeCheck, Users } from 'lucide-react'
import PageHero from '../components/PageHero'
import Reveal from '../components/Reveal'
import GradientBlobs from '../components/GradientBlobs'
import ParallaxLayer from '../components/ParallaxLayer'
import RadialGauge from '../components/charts/RadialGauge'

const ratioChecks = [
  {
    icon: PieChart,
    title: 'Revenue purity ratio',
    copy: 'Non-halal revenue — interest, gambling, alcohol, and similarly impermissible sources — must stay under a strict share of total revenue. Anything over the line is excluded automatically, before a human ever reviews it.',
    metric: 95,
    metricLabel: 'Minimum halal revenue share required',
  },
  {
    icon: Scale,
    title: 'Debt & interest ratio',
    copy: 'Interest-bearing debt and interest income are measured against thresholds aligned with AAOIFI Sharia standards — heavily leveraged or interest-dependent businesses don’t pass.',
    metric: 67,
    metricLabel: 'Maximum interest-bearing exposure permitted',
  },
  {
    icon: BadgeCheck,
    title: 'Scholar certification',
    copy: 'Passing the automated ratios earns a first pass — not a listing. Our Sharia Supervisory Board reviews and certifies every product individually before it reaches an investor.',
    metric: 100,
    metricLabel: 'Products certified before listing',
  },
  {
    icon: Users,
    title: 'Ethicality score',
    copy: 'Halal is the floor, not the ceiling. We separately score community impact, environmental care, and labor practices, so a "compliant" opportunity is also a genuinely good one.',
    metric: 92,
    metricLabel: 'Average ethicality score, platform-wide',
  },
]

const certifications = [
  {
    icon: ShieldCheck,
    name: 'Sharia Supervisory Board (SSB)',
    purpose: 'Governance of Sharia compliance across the platform.',
  },
  {
    icon: FileCheck2,
    name: 'Product-specific certification / fatwa',
    purpose: 'Each investment product is individually certified as Sharia-compliant.',
  },
  {
    icon: BookOpenCheck,
    name: 'AAOIFI / IFSB standards',
    purpose: 'Internal policy, audit, and reporting standards for Sharia governance.',
  },
  {
    icon: Landmark,
    name: 'Regulatory licence (QFMA / QFCRA)',
    purpose: 'Legal permission to operate investment services in Qatar.',
  },
]

const phases = [
  {
    label: 'Phase 1 — Now',
    title: 'Allocation, analysis & education',
    points: [
      'No client funds are held, pooled, or invested',
      'Sharia-compliant allocation guidance based on your values, risk, and time horizon',
      'Transparent explanations of why each opportunity is halal',
      'Educational tools covering Islamic finance, Zakat, and ethical investing',
    ],
  },
  {
    label: 'Phase 2 — Post-approval',
    title: 'Fractional investment enablement',
    points: [
      'Actual fractional participation in vetted opportunities',
      'Structured Sharia-compliant financing — murabaha, salam, and ijara models',
      'Ongoing ownership tracking, reporting, and profit distribution',
      'Activated only after full regulatory approval and operational readiness',
    ],
  },
]

const process = [
  {
    icon: Search,
    title: 'Pre-launch Sharia review',
    copy: 'Every workflow, contract template, and payment flow is evaluated before it ever reaches a user.',
  },
  {
    icon: RefreshCcw,
    title: 'Ongoing monitoring',
    copy: 'Executed transactions and system changes are reviewed continuously to catch deviations early.',
  },
  {
    icon: ClipboardCheck,
    title: 'Annual Sharia audit',
    copy: 'A comprehensive audit and public compliance report at the end of every financial year.',
  },
]

export default function Sharia() {
  return (
    <>
      <PageHero
        eyebrow="Governance"
        title="Sharia-first isn't a feature. It's the architecture."
        description="Every opportunity on TharwaQa passes through certified governance before it reaches an investor — not adapted for compliance after the fact, but built from Sharia principles from day one."
      />

      <section className="relative overflow-hidden border-t border-white/5 py-20 lg:py-28">
        <ParallaxLayer speed={25}>
          <GradientBlobs variant="section" />
        </ParallaxLayer>

        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <Reveal className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-gold-300">
              The methodology
            </p>
            <h2 className="mt-4 text-3xl font-semibold lg:text-4xl">
              Halal, measured — not just claimed.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-smoke-300">
              Every opportunity is checked against concrete ratios before a scholar ever signs
              off. Here's exactly what gets measured.
            </p>
          </Reveal>

          <div className="mt-12 grid gap-5 sm:grid-cols-2">
            {ratioChecks.map((check, i) => (
              <Reveal key={check.title} delay={(i % 2) * 0.08}>
                <div className="gradient-card glow-hover flex h-full items-start gap-5 rounded-3xl p-7">
                  <RadialGauge value={check.metric} size={64} stroke={6} color="#dcb876" />
                  <div>
                    <div className="flex items-center gap-2">
                      <check.icon size={16} className="text-gold-300" />
                      <h3 className="text-base font-semibold text-[#f3f1ea]">{check.title}</h3>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-smoke-300">{check.copy}</p>
                    <p className="mt-3 text-xs uppercase tracking-[0.08em] text-smoke-500">{check.metricLabel}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden border-t border-white/5 py-20 lg:py-28">
        <ParallaxLayer speed={30}>
          <GradientBlobs variant="section" />
        </ParallaxLayer>

        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <Reveal className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-semibold lg:text-4xl">What we're certified by</h2>
            <p className="mt-4 text-base leading-relaxed text-smoke-300">
              We're actively building the trust and governance infrastructure Muslim investors
              deserve — here's the framework it stands on.
            </p>
          </Reveal>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {certifications.map((c, i) => (
              <Reveal key={c.name} delay={i * 0.07}>
                <div className="gradient-card-gold glow-hover-gold h-full rounded-2xl p-6">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-gold-500/25 to-gold-300/5 text-gold-300">
                    <c.icon size={20} />
                  </span>
                  <h3 className="mt-5 text-sm font-semibold text-[#f3f1ea]">{c.name}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-smoke-300">{c.purpose}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden border-t border-white/5 py-20 lg:py-28">
        <div className="mesh-bg absolute inset-0 -z-20 opacity-50" />
        <ParallaxLayer speed={30}>
          <GradientBlobs variant="section" />
        </ParallaxLayer>

        <div className="mx-auto max-w-6xl px-6 lg:px-10">
          <Reveal className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-300">
              Regulatory positioning
            </p>
            <h2 className="mt-4 text-3xl font-semibold lg:text-4xl">
              A phased model, built for supervisory trust.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-smoke-300">
              TharwaQa is developing inside Qatar's QCB regulatory sandbox. We don't touch client
              money until we've earned the right to.
            </p>
          </Reveal>

          <div className="mt-12 grid gap-6 lg:grid-cols-2">
            {phases.map((phase, i) => (
              <Reveal key={phase.label} delay={i * 0.1}>
                <div
                  className={`h-full rounded-3xl p-8 ${
                    i === 0 ? 'gradient-card-gold glow-hover-gold' : 'gradient-card glow-hover'
                  }`}
                >
                  <p className={`text-xs font-semibold uppercase tracking-[0.12em] ${i === 0 ? 'text-gold-300' : 'text-smoke-300'}`}>
                    {phase.label}
                  </p>
                  <h3 className="mt-3 text-2xl font-semibold text-[#f3f1ea]">{phase.title}</h3>
                  <ul className="mt-6 space-y-3">
                    {phase.points.map((point) => (
                      <li key={point} className="flex items-start gap-3 text-sm leading-relaxed text-smoke-100/85">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-300" />
                        {point}
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden border-t border-white/5 py-20 lg:py-28">
        <ParallaxLayer speed={25}>
          <GradientBlobs variant="section" />
        </ParallaxLayer>

        <div className="mx-auto max-w-5xl px-6 lg:px-10">
          <Reveal className="text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-300">
              How compliance actually works
            </p>
            <h2 className="mt-4 text-3xl font-semibold lg:text-4xl">
              Sharia oversight, on a schedule.
            </h2>
          </Reveal>

          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {process.map((step, i) => (
              <Reveal key={step.title} delay={i * 0.1}>
                <div className="gradient-card glow-hover rounded-2xl p-7 text-center">
                  <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-gradient-to-br from-blue-400/20 to-blue-500/5 text-blue-300">
                    <step.icon size={20} />
                  </span>
                  <h3 className="mt-5 text-base font-semibold text-[#f3f1ea]">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-smoke-300">{step.copy}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
