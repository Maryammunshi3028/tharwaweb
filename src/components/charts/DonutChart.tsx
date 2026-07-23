import { motion, useInView } from 'motion/react'
import { useRef } from 'react'

interface Segment {
  value: number
  color: string
}

interface DonutChartProps {
  segments: Segment[]
  size?: number
  stroke?: number
}

export default function DonutChart({ segments, size = 72, stroke = 10 }: DonutChartProps) {
  const ref = useRef<SVGSVGElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.6 })
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius
  let cumulative = 0

  return (
    <svg ref={ref} width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
      {segments.map((seg, i) => {
        const dash = (seg.value / 100) * circumference
        const gap = circumference - dash
        const rotation = (cumulative / 100) * 360
        cumulative += seg.value
        return (
          <motion.circle
            key={i}
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={seg.color}
            strokeWidth={stroke}
            strokeDasharray={`${dash} ${gap}`}
            strokeLinecap="round"
            style={{ transformOrigin: '50% 50%', rotate: rotation }}
            initial={{ strokeDasharray: `0 ${circumference}` }}
            animate={{ strokeDasharray: inView ? `${dash} ${gap}` : `0 ${circumference}` }}
            transition={{ duration: 1, delay: i * 0.15, ease: [0.16, 1, 0.3, 1] }}
          />
        )
      })}
    </svg>
  )
}
