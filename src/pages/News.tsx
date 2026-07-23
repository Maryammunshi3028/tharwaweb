import { TrendingUp, Landmark, Layers, Leaf, ArrowRight } from 'lucide-react'
import PageHero from '../components/PageHero'
import Reveal from '../components/Reveal'
import GradientBlobs from '../components/GradientBlobs'
import ParallaxLayer from '../components/ParallaxLayer'
import MagneticButton from '../components/MagneticButton'
import { useWaitlist } from '../context/WaitlistContext'

const insights = [
  {
    icon: TrendingUp,
    tag: 'Market insight',
    title: 'Global Islamic finance assets cross $3 trillion',
    summary:
      'Islamic finance assets grew roughly 21% year-on-year to reach $4.9T in 2023, with projections putting the market at $6.7T by 2027 — the backdrop TharwaQa is building into.',
    source: 'LSEG — Islamic Finance Development Report 2024',
  },
  {
    icon: Landmark,
    tag: 'Regional trend',
    title: 'GCC fintech is scaling fast, and Qatar is leading the surge',
    summary:
      'GCC fintech is projected to grow from $10.5B in 2025 to $29.8B by 2032. Qatar alone saw a 581% surge in fintech funding as investment activity rebounds across the region.',
    source: 'Khaleej Times — GCC FinTech · QNB Report',
  },
  {
    icon: Layers,
    tag: 'Product trend',
    title: 'Fractional ownership and tokenization are going mainstream',
    summary:
      'Investors are increasingly favoring fractional real-world assets — real estate, sukuk, commodities. Tokenized assets exceeded $25B in 2025, validating the fractional model TharwaQa is built on.',
    source: 'QFC Digital Assets Report 2025',
  },
  {
    icon: Leaf,
    tag: 'Sustainability',
    title: 'ESG-linked sukuk issuance is accelerating',
    summary:
      'Green and ESG-aligned sukuk issuance is on the rise, with $8.4B issued in a single recent year — a signal that ethical and Sharia-compliant investing are converging, not competing.',
    source: 'ICD–LSEG Report 2023',
  },
]

export default function News() {
  const { openWaitlist } = useWaitlist()

  return (
    <>
      <PageHero
        eyebrow="Market intelligence"
        title="The market we're building for."
        description="We'll publish TharwaQa's own updates and quarterly market reports here as Phase 1 progresses. For now, here's the data shaping our roadmap."
      />

      <section className="relative overflow-hidden border-t border-white/5 py-20 lg:py-28">
        <ParallaxLayer speed={30}>
          <GradientBlobs variant="section" />
        </ParallaxLayer>

        <div className="mx-auto max-w-6xl px-6 lg:px-10">
          <div className="grid gap-5 sm:grid-cols-2">
            {insights.map((item, i) => (
              <Reveal key={item.title} delay={(i % 2) * 0.08}>
                <div className="gradient-card glow-hover h-full rounded-3xl p-7">
                  <div className="flex items-center justify-between">
                    <span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-blue-400/20 to-blue-500/5 text-blue-300">
                      <item.icon size={20} />
                    </span>
                    <span className="rounded-full border border-white/10 px-3 py-1 text-xs uppercase tracking-[0.08em] text-smoke-300">
                      {item.tag}
                    </span>
                  </div>
                  <h3 className="mt-5 text-lg font-semibold leading-snug text-[#f3f1ea]">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-smoke-300">{item.summary}</p>
                  <p className="mt-5 text-xs text-smoke-500">Source: {item.source}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal delay={0.2} className="gradient-card-gold mt-16 flex flex-col items-center gap-4 rounded-3xl p-10 text-center">
            <p className="text-lg font-semibold text-[#f3f1ea]">
              TharwaQa's own market reports launch alongside Phase 1 onboarding.
            </p>
            <p className="max-w-md text-sm text-smoke-300">
              Join the waitlist to get quarterly Qatar and GCC market reports the moment they're published.
            </p>
            <MagneticButton
              onClick={() => openWaitlist()}
              strength={0.3}
              className="mt-2 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-gold-500 to-gold-300 px-6 py-3 text-sm font-semibold text-navy-950 shadow-lg shadow-gold-500/20"
            >
              Join the waitlist <ArrowRight size={16} />
            </MagneticButton>
          </Reveal>
        </div>
      </section>
    </>
  )
}
