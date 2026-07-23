import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'
import { Award, Puzzle, Scale, Rocket, Zap, Landmark, Sparkles, Briefcase, Code2 } from 'lucide-react'
import SplitPageHero from '../components/SplitPageHero'
import Reveal from '../components/Reveal'
import GradientBlobs from '../components/GradientBlobs'
import ParallaxLayer from '../components/ParallaxLayer'

const milestones = [
  {
    icon: Award,
    title: 'Top 3 at QFTH',
    copy: 'Won 25,000 QAR as a Top 3 team at the Qatar FinTech Hub program.',
  },
  {
    icon: Puzzle,
    title: 'Partnered with Veroke',
    copy: 'Brought on Veroke as our app development partner to build the TharwaQa platform.',
  },
  {
    icon: Scale,
    title: 'Partnered with Morison & Panacea',
    copy: 'Working with Morison and Panacea to shape our regulatory policies and compliance framework.',
  },
  {
    icon: Rocket,
    title: 'Web Summit — Impact Startup',
    copy: 'Showcased TharwaQa at Web Summit and won an Impact Startup certificate.',
  },
  {
    icon: Zap,
    title: 'AIX Hackathon & beyond',
    copy: 'Took part in AIX Hackathon and other hackathons for exposure, feedback, and product development.',
  },
  {
    icon: Landmark,
    title: 'QFC registration',
    copy: 'Registered with the Qatar Financial Centre (QFC) as a non-regulated entity.',
  },
]

const team = [
  {
    name: 'Maryam Faizan Munshi',
    role: 'Founder & CEO',
    icon: Briefcase,
    bio: 'Sets the vision and strategy, leads investor and regulator relations, and holds governance and Sharia alignment across every decision.',
  },
  {
    name: 'Faizan Munshi',
    role: 'Key Partner',
    icon: Briefcase,
    bio: 'Long-term strategic collaborator involved in high-value decision-making across the platform.',
  },
  {
    name: 'Tech Team',
    role: 'Engineering & Product',
    icon: Code2,
    bio: 'Builds and maintains TharwaQa end to end — from onboarding flows to the platform’s compliance and reporting systems.',
  },
]

export default function About() {
  const timelineRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: timelineRef, offset: ['start 70%', 'end 60%'] })
  const lineHeight = useTransform(scrollYProgress, [0, 1], ['0%', '100%'])

  return (
    <>
      <SplitPageHero
        eyebrow="About us"
        title="Built with intent, one milestone at a time."
        description="TharwaQa didn't start with funding or fanfare — it started with a gap we couldn't stop noticing. Here's what's happened since."
      />

      <section className="relative pt-8 pb-24 lg:pt-10 lg:pb-32">
        <ParallaxLayer speed={25}>
          <GradientBlobs variant="dense" />
        </ParallaxLayer>

        <div className="mx-auto max-w-4xl px-6 lg:px-10">
          <div ref={timelineRef} className="relative">
            <div className="absolute left-6 top-2 bottom-2 w-px bg-white/8 lg:left-1/2" />
            <motion.div
              className="absolute left-6 top-2 w-px bg-gradient-to-b from-gold-400 to-blue-400 lg:left-1/2"
              style={{ height: lineHeight }}
            />

            <div className="space-y-12">
              {milestones.map((step, i) => (
                <Reveal key={step.title} delay={0.05}>
                  <div
                    className={`relative flex flex-col gap-6 pl-16 lg:flex-row lg:items-center lg:gap-12 lg:pl-0 ${
                      i % 2 === 1 ? 'lg:flex-row-reverse' : ''
                    }`}
                  >
                    <div className="absolute left-0 top-0 grid h-12 w-12 place-items-center rounded-2xl border border-gold-400/40 bg-navy-900 text-gold-300 shadow-lg shadow-gold-500/20 lg:static lg:mx-auto lg:shrink-0">
                      <step.icon size={20} />
                    </div>
                    <div className="gradient-card glow-ambient flex-1 rounded-2xl p-6 lg:p-7">
                      <h3 className="text-xl font-semibold text-[#f3f1ea]">{step.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-smoke-300">{step.copy}</p>
                    </div>
                    <div className="hidden flex-1 lg:block" />
                  </div>
                </Reveal>
              ))}

              <Reveal delay={0.1}>
                <div className="relative flex flex-col gap-6 pl-16 lg:flex-row lg:items-center lg:gap-12 lg:pl-0">
                  <div className="absolute left-0 top-0 grid h-12 w-12 place-items-center rounded-2xl border border-dashed border-blue-300/40 bg-navy-900 text-blue-300 lg:static lg:mx-auto lg:shrink-0">
                    <Sparkles size={20} />
                  </div>
                  <div className="glass-panel glow-ambient flex-1 rounded-2xl border-dashed p-6 lg:p-7">
                    <p className="text-xs font-semibold uppercase tracking-[0.12em] text-blue-300">
                      What's next
                    </p>
                    <h3 className="mt-2 text-xl font-semibold text-[#f3f1ea]">More milestones ahead</h3>
                    <p className="mt-2 text-sm leading-relaxed text-smoke-300">
                      Progressing through the QCB regulatory sandbox and expanding the same model
                      across the GCC — Qatar first, region next.
                    </p>
                  </div>
                  <div className="hidden flex-1 lg:block" />
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden border-t border-white/5 py-24 lg:py-32">
        <ParallaxLayer speed={25}>
          <GradientBlobs variant="vivid" />
        </ParallaxLayer>

        <div className="mx-auto max-w-5xl px-6 lg:px-10">
          <Reveal className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-300">
              Who's building this
            </p>
            <h2 className="mt-4 text-3xl font-semibold lg:text-4xl">
              A small team, held to a high standard.
            </h2>
          </Reveal>

          <div className="mt-12 grid gap-5 sm:grid-cols-3">
            {team.map((member, i) => (
              <Reveal key={member.name} delay={(i % 3) * 0.08}>
                <div className="gradient-card glow-ambient h-full rounded-2xl p-6">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-blue-400/20 to-blue-500/5 text-blue-300">
                    <member.icon size={20} />
                  </span>
                  <h3 className="mt-5 text-lg font-semibold text-[#f3f1ea]">{member.name}</h3>
                  <p className="mt-1 text-sm font-medium text-gold-300">{member.role}</p>
                  <p className="mt-3 text-sm leading-relaxed text-smoke-300">{member.bio}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
