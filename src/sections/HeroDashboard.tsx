import { Sparkles, Leaf, Scale3d, ShieldCheck, Sprout, Anchor, HeartHandshake, Building2 } from 'lucide-react'
import FloatingChip from '../components/FloatingChip'
import TiltCard from '../components/TiltCard'
import PhoneMockup from '../components/PhoneMockup'
import RadialGauge from '../components/charts/RadialGauge'

const sectorIcons = [
  { icon: Sprout, label: 'Agritech' },
  { icon: Building2, label: 'Local SMEs' },
  { icon: Anchor, label: 'Marine support' },
  { icon: HeartHandshake, label: 'Community & charity' },
]

export default function HeroDashboard() {
  return (
    <div className="relative mx-auto h-[420px] w-full max-w-3xl sm:h-[480px]">
      <div className="absolute inset-0 flex items-center justify-center">
        <PhoneMockup width={230} />
      </div>

      <FloatingChip
        duration={7.5}
        delay={-1.2}
        className="glow-hover gradient-card absolute left-[2%] top-[6%] z-20 w-[160px] rounded-2xl p-4 shadow-xl shadow-brand-900/15 backdrop-blur sm:left-[8%]"
      >
        <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-smoke-300">Sectors matched</p>
        <div className="mt-3 grid grid-cols-4 gap-1.5">
          {sectorIcons.map((s) => (
            <span
              key={s.label}
              title={s.label}
              className="grid h-8 w-8 place-items-center rounded-lg bg-blue-400/10 text-blue-300"
            >
              <s.icon size={14} />
            </span>
          ))}
        </div>
      </FloatingChip>

      <TiltCard
        maxTilt={6}
        className="glow-hover-gold gradient-card-gold absolute right-[2%] top-[8%] z-20 w-[148px] rounded-2xl p-4 shadow-xl shadow-brand-900/15 backdrop-blur sm:right-[9%]"
      >
        <div className="flex items-center justify-between">
          <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-smoke-300">Ethical score</p>
          <Scale3d size={13} className="text-gold-300" />
        </div>
        <div className="mt-2 flex items-center gap-3">
          <RadialGauge value={92} size={54} stroke={6} color="#b8992f" />
          <span className="font-numeric text-xl font-semibold text-ink">92</span>
        </div>
      </TiltCard>

      <FloatingChip
        duration={8.2}
        delay={-3.4}
        className="glow-hover gradient-card absolute bottom-[8%] right-[3%] z-20 w-[156px] rounded-2xl p-4 shadow-xl shadow-brand-900/15 backdrop-blur sm:right-[10%]"
      >
        <div className="flex items-center justify-between">
          <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-smoke-300">Impact score</p>
          <Leaf size={13} className="text-emerald-300" />
        </div>
        <div className="mt-2 flex items-center gap-3">
          <RadialGauge value={78} size={54} stroke={6} color="#3a5699" />
          <span className="font-numeric text-xl font-semibold text-ink">78</span>
        </div>
      </FloatingChip>

      <FloatingChip
        duration={6.8}
        delay={-0.4}
        className="glow-hover gradient-card absolute bottom-[6%] left-[3%] z-20 w-[164px] rounded-2xl p-4 shadow-xl shadow-brand-900/15 backdrop-blur sm:left-[9%]"
      >
        <div className="flex items-center justify-between">
          <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-smoke-300">Halal ratio</p>
          <ShieldCheck size={13} className="text-emerald-300" />
        </div>
        <div className="mt-2 flex items-center gap-3">
          <RadialGauge value={98} size={54} stroke={6} color="#3a5699" />
          <div>
            <span className="font-numeric text-xl font-semibold text-ink">98%</span>
            <p className="text-[9px] text-smoke-400">Screened compliant</p>
          </div>
        </div>
      </FloatingChip>

      <FloatingChip
        duration={7}
        delay={-2}
        className="glow-hover-gold gradient-card-gold absolute left-1/2 top-[2%] z-30 w-[190px] -translate-x-1/2 rounded-2xl p-4 shadow-2xl shadow-brand-900/15 backdrop-blur"
      >
        <div className="flex items-center gap-1.5">
          <Sparkles size={13} className="text-gold-300" />
          <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-gold-300">Personalized for you</p>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-smoke-100/85">
          A marine-support cooperative just opened — it matches the causes you care about most.
        </p>
      </FloatingChip>
    </div>
  )
}
