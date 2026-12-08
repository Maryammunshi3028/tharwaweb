import { motion } from 'motion/react'

interface AnimatedLineChartProps {
  points: string
  gradientId: string
  colors?: [string, string]
  height?: number
}

export default function AnimatedLineChart({
  points,
  gradientId,
  colors = ['#3a5699', '#b8992f'],
  height = 70,
}: AnimatedLineChartProps) {
  return (
    <svg viewBox={`0 0 260 ${height}`} className="w-full overflow-visible">
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={colors[0]} />
          <stop offset="100%" stopColor={colors[1]} />
        </linearGradient>
      </defs>
      <motion.polyline
        points={points}
        fill="none"
        stroke={`url(#${gradientId})`}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0, opacity: 0 }}
        whileInView={{ pathLength: 1, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.6, ease: [0.16, 1, 0.3, 1] }}
      />
    </svg>
  )
}
