import { motion, useReducedMotion } from 'motion/react'

const bars = [
  { bg: 'linear-gradient(160deg, #070b16, #101a30)', delay: 0 },
  { bg: 'linear-gradient(160deg, #101a30, #26386b)', delay: 0.06 },
  { bg: 'linear-gradient(160deg, #26386b, #c9a15a)', delay: 0.12 },
]

/** A shutter/slideshow-style wipe, keyed by route in the parent via `pathKey`. */
export default function PageTransitionOverlay({ pathKey }: { pathKey: string }) {
  const reduced = useReducedMotion()
  if (reduced) return null

  return (
    <div key={pathKey} className="pointer-events-none fixed inset-0 z-[60] flex">
      {bars.map((bar, i) => (
        <motion.div
          key={i}
          className="h-full flex-1"
          style={{ background: bar.bg, transformOrigin: 'bottom' }}
          initial={{ scaleY: 0 }}
          animate={{ scaleY: [0, 1, 1, 0] }}
          transition={{
            duration: 0.9,
            times: [0, 0.38, 0.55, 1],
            delay: bar.delay,
            ease: [0.76, 0, 0.24, 1],
          }}
        />
      ))}
    </div>
  )
}
