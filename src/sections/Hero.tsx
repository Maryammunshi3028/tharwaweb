import { lazy, Suspense } from 'react'
import { motion } from 'motion/react'
import { ArrowRight } from 'lucide-react'
import GradientBlobs from '../components/GradientBlobs'
import CursorGlow from '../components/CursorGlow'
import BuildingSkyline from '../components/BuildingSkyline'
import MagneticButton from '../components/MagneticButton'
import ParallaxLayer from '../components/ParallaxLayer'
import HeroDashboard from './HeroDashboard'
import { useWaitlist } from '../context/WaitlistContext'

const AmbientEarth = lazy(() => import('../components/globe/AmbientEarth'))

export default function Hero() {
  const { openWaitlist } = useWaitlist()

  return (
    <section className="relative isolate overflow-hidden pt-28 pb-28 lg:pt-32 lg:pb-32">
      <div className="mesh-bg absolute inset-0 -z-30" />
      <ParallaxLayer speed={40}>
        <GradientBlobs variant="hero" />
      </ParallaxLayer>
      <CursorGlow />
      <div className="grain absolute inset-0 -z-10" />
      <ParallaxLayer speed={30} className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[280px] w-full lg:h-[340px]">
        <BuildingSkyline className="h-full w-full opacity-60" />
      </ParallaxLayer>

      {/* ambient earth, full-bleed across the top — the first thing seen */}
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[62vh] min-h-[440px] opacity-90">
        <Suspense fallback={null}>
          <AmbientEarth className="h-full w-full" />
        </Suspense>
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-navy-950 via-navy-950/40 to-transparent" />
      </div>

      <div className="relative mx-auto max-w-5xl px-6 lg:px-10">
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        >
          <HeroDashboard />
        </motion.div>

        <div className="mx-auto -mt-4 max-w-2xl text-center sm:-mt-8">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="mx-auto inline-flex items-center gap-2 rounded-full border border-gold-500/25 bg-gold-500/10 px-4 py-1.5 text-xs font-medium uppercase tracking-[0.14em] text-gold-300"
          >
            Qatar · QCB regulatory sandbox · Sharia-first
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="mt-6 text-4xl leading-[1.05] font-semibold text-balance lg:text-6xl"
          >
            Connecting local SMEs{' '}
            <span className="shimmer-text">with ethical investors.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-smoke-100/85"
          >
            TharwaQa is a Sharia-first community where Qatar's local businesses and values-driven
            investors find each other directly — every match personalized, every opportunity
            screened against Maqasid al-Shariah.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="mt-9 flex flex-wrap items-center justify-center gap-4"
          >
            <MagneticButton
              onClick={() => openWaitlist('investor')}
              className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-gold-500 to-gold-300 px-6 py-3.5 text-sm font-semibold text-navy-950 shadow-lg shadow-gold-500/20"
            >
              Register as an investor
              <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
            </MagneticButton>
            <MagneticButton
              onClick={() => openWaitlist('sme')}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 px-6 py-3.5 text-sm font-semibold text-smoke-100 transition-colors hover:border-blue-300/50 hover:text-blue-200"
              strength={0.25}
            >
              Register your SME
            </MagneticButton>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.75 }}
            className="mt-12 flex flex-wrap items-center justify-center gap-2"
          >
            {['Agritech', 'Local SMEs', 'Community & charity', 'Marine support'].map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-xs text-smoke-100/80"
              >
                {tag}
              </span>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  )
}
