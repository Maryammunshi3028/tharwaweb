import { X, Check, ArrowRight } from 'lucide-react'
import Reveal from '../components/Reveal'
import GradientBlobs from '../components/GradientBlobs'
import ParallaxLayer from '../components/ParallaxLayer'

const problems = [
  'Steep minimums lock everyday investors out of real estate, sukuk, and funds',
  'Halal apps rarely offer transparent, verifiable Sharia screening — just a label',
  'Vetted local SMEs and community projects can’t reach ethical, values-aligned capital',
  'Onboarding and cross-border compliance are built for institutions, not individuals',
]

const solutions = [
  'Direct, personalized access to real-economy SMEs, community projects, and sukuk',
  'Every opportunity passes an automated + scholar-certified Sharia screening engine',
  'A direct, transparent bridge between ethical investors and the businesses building Qatar',
  'Digital-first onboarding built around your values, not your account size',
]

export default function ProblemSolution() {
  return (
    <section id="problem-solution" className="relative overflow-hidden border-t border-brand-900/8 py-28 lg:py-36">
      <ParallaxLayer speed={30}>
        <GradientBlobs variant="section" />
      </ParallaxLayer>

      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-300">
            The gap, and how we close it
          </p>
          <h2 className="mt-4 text-4xl font-semibold lg:text-5xl">
            Capital exists. It just doesn't reach the real economy.
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-smoke-100/80">
            Middle-class Muslims in Qatar want to invest ethically — but the market was built for
            institutions and the ultra-wealthy. Local SMEs, in turn, can't reach the investors who
            share their values.
          </p>
        </Reveal>

        <div className="mt-16 grid gap-6 lg:grid-cols-2 lg:gap-8">
          <Reveal delay={0.05} className="gradient-card glow-hover rounded-3xl p-8 lg:p-10">
            <p className="text-sm font-semibold uppercase tracking-[0.12em] text-smoke-300">
              Today
            </p>
            <ul className="mt-6 space-y-5">
              {problems.map((item) => (
                <li key={item} className="flex items-start gap-3 text-smoke-100/80">
                  <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-red-400/10 text-red-300">
                    <X size={13} />
                  </span>
                  <span className="leading-relaxed">{item}</span>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={0.15} className="gradient-card-gold glow-hover-gold relative rounded-3xl p-8 lg:p-10">
            <p className="text-sm font-semibold uppercase tracking-[0.12em] text-gold-300">
              With TharwaQa
            </p>
            <ul className="mt-6 space-y-5">
              {solutions.map((item) => (
                <li key={item} className="flex items-start gap-3 text-smoke-100/90">
                  <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-emerald-400/10 text-emerald-300">
                    <Check size={13} />
                  </span>
                  <span className="leading-relaxed">{item}</span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        <Reveal delay={0.2} className="mt-14 flex flex-col items-center gap-4 text-center">
          <p className="max-w-xl text-sm leading-relaxed text-smoke-300">
            We're building in phases — starting inside Qatar's regulatory sandbox with allocation,
            analysis, and education, then activating fractional investment execution once fully
            approved.
          </p>
          <a
            href="/how-it-works"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-300 hover:text-blue-200"
          >
            See exactly how it works <ArrowRight size={15} />
          </a>
        </Reveal>
      </div>
    </section>
  )
}
