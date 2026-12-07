import { motion, useReducedMotion } from 'motion/react'

const bars = [
  { bg: 'linear-gradient(160deg, #f5f7fc, #e4ebf9)', delay: 0 },
  { bg: 'linear-gradient(160deg, #c6d3f1, #6f88c6)', delay: 0.06 },
  { bg: 'linear-gradient(160deg, #2d4785, #b8992f)', delay: 0.12 },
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
