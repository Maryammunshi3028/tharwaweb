import type { ReactNode, CSSProperties } from 'react'

interface FloatingChipProps {
  children: ReactNode
  className?: string
  duration?: number
  delay?: number
}

export default function FloatingChip({ children, className = '', duration = 6, delay = 0 }: FloatingChipProps) {
  const style: CSSProperties = {
    animationDuration: `${duration}s`,
    animationDelay: `${delay}s`,
  }
  return (
    <div className={`animate-drift ${className}`} style={style}>
      {children}
    </div>
  )
}
