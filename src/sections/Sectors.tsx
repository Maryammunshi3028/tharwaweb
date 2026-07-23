import { Sprout, Building2, HeartHandshake, Anchor, Landmark, GraduationCap, ArrowRight } from 'lucide-react'
import Reveal from '../components/Reveal'
import GradientBlobs from '../components/GradientBlobs'
import ParallaxLayer from '../components/ParallaxLayer'

const sectors = [
  {
    icon: Sprout,
    title: 'Agritech',
    copy: 'Sustainable farming, food security, and agricultural innovation across Qatar and the Gulf.',
    gradient: 'from-[#1d2c52] via-[#26386b] to-[#5f93e0]/30',
  },
  {
    icon: Building2,
    title: 'Local SMEs',
    copy: 'Everyday businesses — logistics, retail, hospitality — that keep the local economy moving.',
    gradient: 'from-[#16223f] via-[#1d2c52] to-[#93b7ee]/25',
  },
  {
    icon: HeartHandshake,
    title: 'Community & charity',
    copy: 'Give directly to community programs and causes, transparently tracked from contribution to impact.',
    gradient: 'from-[#1d2c52] via-[#c9a15a]/25 to-[#26386b]',
  },
  {
    icon: Anchor,
    title: 'Marine support',
    copy: 'Coastal and marine conservation, sustainable fisheries, and ocean-focused ventures.',
    gradient: 'from-[#16223f] via-[#26386b] to-[#5f93e0]/25',
  },
  {
    icon: Landmark,
    title: 'Real estate',
    copy: 'Vetted property opportunities, screened and structured under Sharia-compliant terms.',
    gradient: 'from-[#1d2c52] via-[#26386b] to-[#dcb876]/25',
  },
  {
    icon: GraduationCap,
    title: 'Education & skills',
    copy: 'Learning centers and vocational training that build capability, not just capital.',
    gradient: 'from-[#16223f] via-[#1d2c52] to-[#c9a15a]/20',
  },
]

export default function Sectors() {
  return (
    <section id="sectors" className="relative overflow-hidden border-t border-white/5 py-28 lg:py-36">
      <ParallaxLayer speed={25}>
        <GradientBlobs variant="dense" />
      </ParallaxLayer>

      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-300">
            What you can support
          </p>
          <h2 className="mt-4 text-4xl font-semibold lg:text-5xl">
            Every match starts with a cause you actually care about.
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-smoke-100/80">
            Tell us what matters to you, and we'll surface the local businesses and community
            programs that fit — across every sector below.
          </p>
        </Reveal>

        <div className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {sectors.map((sector, i) => (
            <Reveal key={sector.title} delay={(i % 3) * 0.07}>
              <div
                className={`glow-hover relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br ${sector.gradient} p-7`}
              >
                <span className="grid h-11 w-11 place-items-center rounded-xl border border-white/15 bg-white/10 text-white backdrop-blur">
                  <sector.icon size={20} />
                </span>
                <h3 className="mt-5 text-lg font-semibold text-[#f3f1ea]">{sector.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-smoke-100/80">{sector.copy}</p>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.15} className="mt-12 text-center">
          <a
            href="/how-it-works"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-gold-300 hover:text-gold-200"
          >
            See how personalization works <ArrowRight size={15} />
          </a>
        </Reveal>
      </div>
    </section>
  )
}
