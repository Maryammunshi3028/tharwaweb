import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ChevronDown } from 'lucide-react'
import PageHero from '../components/PageHero'
import Reveal from '../components/Reveal'
import GradientBlobs from '../components/GradientBlobs'
import ParallaxLayer from '../components/ParallaxLayer'

const faqs = [
  {
    q: 'How does TharwaQa personalize my experience?',
    a: 'You tell us the causes and sectors you care about — agritech, local SMEs, marine support, community giving, and more — along with your values and risk comfort. Every match you see is filtered through that profile, not a generic list.',
  },
  {
    q: 'Is TharwaQa live yet?',
    a: 'We’re currently in Phase 1, operating inside Qatar’s QCB regulatory sandbox. In this phase, TharwaQa provides Sharia-compliant allocation guidance, screening explanations, and education — no client funds are held, pooled, or invested. Phase 2 activates fractional participation once we have full regulatory approval.',
  },
  {
    q: 'What exactly makes something "halal" on TharwaQa?',
    a: 'A concrete set of checks, not a label: a revenue-purity ratio (non-halal revenue must stay under a strict threshold), a debt/interest ratio in line with AAOIFI standards, and sign-off from our Sharia Supervisory Board before anything is listed. See our Sharia & compliance page for the full breakdown.',
  },
  {
    q: 'What can I actually support?',
    a: 'Local SMEs, agritech, marine and environmental initiatives, community and charity programs, real estate, and education — each screened and certified the same way, whether you’re investing or donating.',
  },
  {
    q: 'How can my SME get involved?',
    a: 'Register your interest and get profiled during Phase 1 — no fundraising pressure, just readiness assessment and visibility to values-aligned investors. In Phase 2, eligible SMEs can raise funding through Sharia-compliant structures, without interest-based loans or heavy collateral requirements.',
  },
  {
    q: 'Will TharwaQa expand beyond Qatar?',
    a: 'Yes. Qatar is our launch market, with planned expansion across the GCC — UAE, KSA, Kuwait, and Oman — within 3 to 5 years.',
  },
  {
    q: 'What about Zakat and Hajj planning?',
    a: 'Both are on our roadmap: a transparent Zakat feature with auto-calculated liability and reporting, and AI-guided Hajj and Umrah savings planning.',
  },
]

export default function Faq() {
  const [open, setOpen] = useState<number | null>(0)

  return (
    <>
      <PageHero
        eyebrow="Questions, answered"
        title="Everything you're wondering, before you ask."
        description="If something's still unclear after this, email us — we'd rather explain it properly than have you guess."
      />

      <section className="relative overflow-hidden border-t border-white/5 py-20 lg:py-28">
        <ParallaxLayer speed={25}>
          <GradientBlobs variant="section" />
        </ParallaxLayer>

        <div className="mx-auto max-w-3xl px-6 lg:px-10">
          <div className="space-y-3">
            {faqs.map((item, i) => {
              const isOpen = open === i
              return (
                <Reveal key={item.q} delay={Math.min(i * 0.04, 0.3)}>
                  <div className="gradient-card glow-hover overflow-hidden rounded-2xl">
                    <button
                      type="button"
                      onClick={() => setOpen(isOpen ? null : i)}
                      className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                      aria-expanded={isOpen}
                    >
                      <span className="text-base font-medium text-[#f3f1ea]">{item.q}</span>
                      <ChevronDown
                        size={18}
                        className={`shrink-0 text-smoke-300 transition-transform duration-300 ${isOpen ? 'rotate-180 text-gold-300' : ''}`}
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                          className="overflow-hidden"
                        >
                          <p className="px-6 pb-6 text-sm leading-relaxed text-smoke-300">{item.a}</p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </Reveal>
              )
            })}
          </div>

          <Reveal delay={0.2} className="mt-12 text-center text-sm text-smoke-300">
            Still have a question?{' '}
            <a href="mailto:tharwacapitalreach@gmail.com" className="font-semibold text-blue-300 hover:text-blue-200">
              tharwacapitalreach@gmail.com
            </a>
          </Reveal>
        </div>
      </section>
    </>
  )
}
