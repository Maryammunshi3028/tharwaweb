import { lazy, Suspense } from 'react'
import { ArrowUpRight } from 'lucide-react'
import Reveal from '../components/Reveal'

const Globe = lazy(() => import('../components/globe/Globe'))

const cities = ['Doha', 'Dubai', 'Riyadh', 'Kuwait City', 'Muscat']

export default function GlobalReach() {
  return (
    <section className="relative overflow-hidden border-t border-brand-900/8 py-28 lg:py-36">
      <div className="mesh-bg absolute inset-0 -z-20 opacity-60" />

      <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 lg:grid-cols-[0.85fr_1.15fr] lg:px-10">
        <Reveal>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-300">
            One hub, a growing network
          </p>
          <h2 className="mt-4 text-4xl font-semibold leading-tight lg:text-5xl">
            Doha first. The GCC next.
          </h2>
          <p className="mt-5 max-w-md text-base leading-relaxed text-smoke-100/80">
            TharwaQa starts by connecting Qatari SMEs directly with local investors — then extends
            the same network across the Gulf, region by region.
          </p>
          <div className="mt-8 flex flex-wrap gap-2">
            {cities.map((city) => (
              <span
                key={city}
                className="rounded-full border border-brand-900/12 bg-white/70 px-3.5 py-1.5 text-xs text-smoke-100/80"
              >
                {city}
              </span>
            ))}
          </div>
          <a
            href="/how-it-works"
            className="mt-8 inline-flex items-center gap-1.5 text-sm font-semibold text-gold-300 hover:text-gold-200"
          >
            See the roadmap <ArrowUpRight size={15} />
          </a>
        </Reveal>

        <Reveal delay={0.15} className="relative">
          <Suspense
            fallback={
              <div className="mx-auto aspect-square w-full max-w-xl animate-pulse rounded-full border border-brand-900/12 bg-navy-900/40" />
            }
          >
            <Globe className="mx-auto aspect-square w-full max-w-xl" />
          </Suspense>
        </Reveal>
      </div>
    </section>
  )
}
