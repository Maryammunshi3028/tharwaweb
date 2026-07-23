import {
  SlidersHorizontal,
  ShieldCheck,
  Bot,
  Leaf,
  Users,
  BellRing,
  Lock,
  Smartphone,
} from 'lucide-react'
import Reveal from '../components/Reveal'
import GradientBlobs from '../components/GradientBlobs'
import ParallaxLayer from '../components/ParallaxLayer'

const features = [
  {
    icon: SlidersHorizontal,
    title: 'Personalized Investment Preferences',
    copy: 'Set your risk tolerance, liquidity needs, and Sharia tolerance once — every recommendation adapts to it.',
  },
  {
    icon: ShieldCheck,
    title: 'Ethical Screening',
    copy: 'An automated + scholar-certified engine filters every opportunity through Maqasid al-Shariah before you ever see it.',
  },
  {
    icon: Bot,
    title: 'AI Portfolio Assistant',
    copy: 'Get plain-language, data-backed suggestions — rebalance, diversify, or double down, always explained.',
  },
  {
    icon: Leaf,
    title: 'Impact Tracking',
    copy: 'Watch financial return and real-world impact — jobs created, sectors strengthened — move together on one dashboard.',
  },
  {
    icon: Users,
    title: 'Community Investing',
    copy: 'Pool capital with others toward shared goals — a neighborhood project, a local venture, a cause worth funding together.',
  },
  {
    icon: BellRing,
    title: 'Smart Notifications',
    copy: 'Distributions, compliance updates, and new vetted opportunities — surfaced the moment they matter, not before.',
  },
  {
    icon: Lock,
    title: 'Secure Infrastructure',
    copy: 'Built on hardened cloud infrastructure with encrypted data, MFA, and an immutable audit trail behind every transaction.',
  },
  {
    icon: Smartphone,
    title: 'Mobile Experience',
    copy: 'A fast, native-feeling app for Android and iOS — investing that fits into your day, not around it.',
  },
]

export default function Features() {
  return (
    <section className="relative overflow-hidden border-t border-white/5 py-28 lg:py-36">
      <ParallaxLayer speed={30}>
        <GradientBlobs variant="dense" />
      </ParallaxLayer>

      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-300">
            What's on the platform
          </p>
          <h2 className="mt-4 text-4xl font-semibold lg:text-5xl">
            Built for how you actually invest.
          </h2>
        </Reveal>

        <div className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f, i) => (
            <Reveal key={f.title} delay={(i % 4) * 0.06}>
              <div className="gradient-card glow-hover group h-full rounded-2xl p-6">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-blue-400/20 to-blue-500/5 text-blue-300 transition-all duration-300 group-hover:scale-110 group-hover:from-gold-500/25 group-hover:to-gold-300/5 group-hover:text-gold-300">
                  <f.icon size={20} />
                </span>
                <h3 className="mt-5 text-base font-semibold text-[#f3f1ea]">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-smoke-300">{f.copy}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
