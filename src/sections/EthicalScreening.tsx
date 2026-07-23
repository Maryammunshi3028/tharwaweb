import { PieChart, Scale, BadgeCheck, Users } from 'lucide-react'
import Reveal from '../components/Reveal'
import RadialGauge from '../components/charts/RadialGauge'

const checks = [
  {
    icon: PieChart,
    title: 'Revenue purity ratio',
    copy: 'Non-halal revenue — interest, gambling, alcohol, and similar sources — must stay under 5% of total revenue before anything qualifies.',
    metric: 95,
    metricLabel: 'Minimum halal revenue share',
  },
  {
    icon: Scale,
    title: 'Debt & interest ratio',
    copy: 'Interest-bearing debt and interest income are checked against strict thresholds, in line with AAOIFI Sharia standards.',
    metric: 67,
    metricLabel: 'Maximum interest-bearing exposure allowed',
  },
  {
    icon: BadgeCheck,
    title: 'Scholar certification',
    copy: 'Every opportunity that passes automated screening is reviewed and certified by our Sharia Supervisory Board before it ever reaches you.',
    metric: 100,
    metricLabel: 'Products certified before listing',
  },
  {
    icon: Users,
    title: 'Ethicality score',
    copy: 'Beyond halal/haram, we score community impact, environmental care, and labor practices — so "compliant" also means "good."',
    metric: 92,
    metricLabel: 'Average ethicality score, platform-wide',
  },
]

export default function EthicalScreening() {
  return (
    <section className="relative border-t border-white/5 py-28 lg:py-36">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-gold-300">
            How screening works
          </p>
          <h2 className="mt-4 text-4xl font-semibold lg:text-5xl">
            Halal isn't a label here. It's a ratio, checked every time.
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-smoke-100/80">
            Every opportunity is measured against concrete Sharia thresholds — not a vibe, a
            number — before a scholar ever signs off.
          </p>
        </Reveal>

        <div className="mt-16 grid gap-5 sm:grid-cols-2">
          {checks.map((check, i) => (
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

        <Reveal delay={0.2} className="mt-12 text-center">
          <a
            href="/sharia"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-300 hover:text-blue-200"
          >
            Read our full Sharia governance framework →
          </a>
        </Reveal>
      </div>
    </section>
  )
}
