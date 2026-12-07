import type { ReactNode } from 'react'
import Reveal from './Reveal'
import GradientBlobs from './GradientBlobs'
import CursorGlow from './CursorGlow'

interface SplitPageHeroProps {
  eyebrow: string
  title: string
  description: ReactNode
}

/**
 * A leaner hero for pages that lead straight into a timeline/dense section
 * below — title sits big on the left, description runs smaller alongside it,
 * and vertical padding is kept tight so real content starts sooner.
 */
export default function SplitPageHero({ eyebrow, title, description }: SplitPageHeroProps) {
  return (
    <section className="relative pt-32 pb-10 lg:pt-40 lg:pb-14">
      <div className="mesh-bg absolute inset-0 -z-20" />
      <GradientBlobs variant="vivid" />
      <CursorGlow size={620} color="rgba(217,146,72,0.28)" />
      <div className="grain absolute inset-0 -z-10" />

      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <Reveal className="grid gap-6 lg:grid-cols-[1.3fr_1fr] lg:items-end lg:gap-14">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-gold-300">
              {eyebrow}
            </p>
            <h1 className="mt-3 text-3xl font-semibold leading-[1.08] text-balance lg:text-5xl">
              {title}
            </h1>
          </div>
          <p className="border-brand-900/12 text-sm leading-relaxed text-smoke-100/75 lg:border-l lg:pl-8 lg:text-base">
            {description}
          </p>
        </Reveal>
      </div>
    </section>
  )
}
