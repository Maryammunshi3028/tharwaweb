import type { ReactNode } from 'react'
import Reveal from './Reveal'
import GradientBlobs from './GradientBlobs'
import CursorGlow from './CursorGlow'

interface PageHeroProps {
  eyebrow: string
  title: string
  description: ReactNode
}

export default function PageHero({ eyebrow, title, description }: PageHeroProps) {
  return (
    <section className="relative overflow-hidden pt-36 pb-20 lg:pt-44 lg:pb-24">
      <div className="mesh-bg absolute inset-0 -z-20 opacity-80" />
      <GradientBlobs variant="hero" />
      <CursorGlow />
      <div className="mx-auto max-w-3xl px-6 text-center lg:px-10">
        <Reveal>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-gold-300">
            {eyebrow}
          </p>
          <h1 className="mt-4 text-4xl font-semibold lg:text-6xl">{title}</h1>
          <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-smoke-100/80">
            {description}
          </p>
        </Reveal>
      </div>
    </section>
  )
}
