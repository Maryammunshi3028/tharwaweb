import { ArrowRight } from 'lucide-react'
import Reveal from '../components/Reveal'
import GradientBlobs from '../components/GradientBlobs'
import MagneticButton from '../components/MagneticButton'
import { useWaitlist } from '../context/WaitlistContext'

export default function WaitlistCta() {
  const { openWaitlist } = useWaitlist()

  return (
    <section id="waitlist" className="relative overflow-hidden border-t border-white/5 py-28 lg:py-36">
      <div className="mesh-bg absolute inset-0 -z-20 opacity-70" />
      <GradientBlobs variant="hero" />

      <div className="mx-auto max-w-2xl px-6 text-center lg:px-10">
        <Reveal>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-gold-300">
            Phase 1 · Building trust before we build volume
          </p>
          <h2 className="mt-4 text-4xl font-semibold lg:text-5xl">Be first through the door.</h2>
          <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-smoke-100/80">
            We're onboarding a limited cohort during Qatar's regulatory sandbox phase. Join the
            waitlist to get early access as an investor, or register your business for
            consideration.
          </p>
        </Reveal>

        <Reveal delay={0.15} className="mt-9 flex flex-wrap items-center justify-center gap-4">
          <MagneticButton
            onClick={() => openWaitlist('investor')}
            className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-gold-500 to-gold-300 px-6 py-3.5 text-sm font-semibold text-navy-950 shadow-lg shadow-gold-500/20"
          >
            Join the waitlist
            <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
          </MagneticButton>
        </Reveal>
        <Reveal delay={0.2}>
          <p className="mt-4 text-xs text-smoke-500">
            No spam, no obligation. Just an early seat when Phase 1 onboarding opens.
          </p>
        </Reveal>
      </div>
    </section>
  )
}
