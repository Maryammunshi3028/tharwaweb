import { useEffect, useRef } from 'react'

interface CursorGlowProps {
  color?: string
  size?: number
}

/**
 * Tracks the mouse via a window listener (scoped to this element's own bounding
 * rect) rather than its own onMouseMove — keeps it permanently pointer-events-none
 * so it never intercepts clicks on content painted above it.
 */
export default function CursorGlow({ color = 'rgba(157,178,230,0.16)', size = 480 }: CursorGlowProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const glowRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = containerRef.current
    const glow = glowRef.current
    if (!container || !glow) return

    function handleMove(e: MouseEvent) {
      const rect = container!.getBoundingClientRect()
      const inside =
        e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom
      if (!inside) {
        glow!.style.opacity = '0'
        return
      }
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top
      glow!.style.transform = `translate(${x - size / 2}px, ${y - size / 2}px)`
      glow!.style.opacity = '1'
    }

    window.addEventListener('mousemove', handleMove, { passive: true })
    return () => window.removeEventListener('mousemove', handleMove)
  }, [size])

  return (
    <div ref={containerRef} className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
      <div
        ref={glowRef}
        className="absolute rounded-full blur-3xl transition-opacity duration-500"
        style={{
          width: size,
          height: size,
          background: `radial-gradient(circle, ${color}, transparent 70%)`,
          opacity: 0,
          willChange: 'transform',
        }}
      />
    </div>
  )
}
