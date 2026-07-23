import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'
import type { ReactNode } from 'react'

interface ParallaxLayerProps {
  children: ReactNode
  speed?: number
  className?: string
}

/**
 * Shifts children vertically as their section scrolls through the viewport.
 * Both the outer ref div and the inner motion.div get an explicit `absolute inset-0`
 * box (via className) so that a `transform` on the inner div — which CSS makes a new
 * containing block for absolutely-positioned descendants — doesn't collapse children
 * that themselves rely on `absolute inset-0` sizing (e.g. GradientBlobs).
 */
export default function ParallaxLayer({ children, speed = 60, className = 'absolute inset-0 -z-20' }: ParallaxLayerProps) {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], [-speed, speed])

  return (
    <div ref={ref} className={className}>
      <motion.div style={{ y }} className="absolute inset-0">
        {children}
      </motion.div>
    </div>
  )
}
