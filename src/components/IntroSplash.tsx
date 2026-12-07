import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'

const MAX_DURATION_MS = 3200

export default function IntroSplash() {
  const [visible, setVisible] = useState(
    () => typeof window !== 'undefined' && window.location.pathname === '/' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const overlayRef = useRef<HTMLDivElement>(null)
  const wordRef = useRef<HTMLHeadingElement>(null)
  const lineRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!visible) return
    document.body.style.overflow = 'hidden'

    const finish = () => {
      document.body.style.overflow = ''
      setVisible(false)
    }

    // Hard failsafe: on a throttled/backgrounded tab, GSAP's rAF-driven ticker
    // can stall indefinitely. Never let the splash block the site past this.
    const failsafe = setTimeout(finish, MAX_DURATION_MS)

    const tl = gsap.timeline({
      onComplete: () => {
        clearTimeout(failsafe)
        finish()
      },
    })

    tl.set(wordRef.current, { opacity: 0, scale: 0.85, filter: 'blur(12px)' })
      .set(lineRef.current, { scaleX: 0 })
      .to(wordRef.current, {
        opacity: 1,
        scale: 1,
        filter: 'blur(0px)',
        duration: 0.9,
        ease: 'power3.out',
      })
      .to(lineRef.current, { scaleX: 1, duration: 0.6, ease: 'power2.out' }, '-=0.3')
      .to({}, { duration: 0.45 })
      .to(wordRef.current, { opacity: 0, y: -16, duration: 0.4, ease: 'power2.in' }, '+=0')
      .to(lineRef.current, { opacity: 0, duration: 0.3 }, '<')
      .to(
        overlayRef.current,
        { yPercent: -100, duration: 0.7, ease: 'expo.inOut' },
        '-=0.15',
      )

    return () => {
      clearTimeout(failsafe)
      tl.kill()
      document.body.style.overflow = ''
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (!visible) return null

  return (
    <div
      ref={overlayRef}
      className="mesh-bg fixed inset-0 z-[100] flex flex-col items-center justify-center"
      aria-hidden="true"
    >
      <h1
        ref={wordRef}
        className="font-display text-5xl font-semibold tracking-tight text-ink sm:text-7xl"
      >
        Tharwa<span className="text-gold-300">Qa</span>
      </h1>
      <div
        ref={lineRef}
        className="mt-6 h-px w-40 origin-center bg-gradient-to-r from-transparent via-gold-400 to-transparent"
      />
    </div>
  )
}
