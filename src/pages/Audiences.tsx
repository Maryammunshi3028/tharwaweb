import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BadgeCheck,
  Ban,
  ClipboardList,
  Compass,
  FileSearch,
  Handshake,
  Heart,
  Mail,
  Megaphone,
  Scale,
  ShieldCheck,
  Sparkles,
  Target,
  UserPlus,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import SplitPageHero from '../components/SplitPageHero'
import Reveal from '../components/Reveal'
import { SdgBadge, SplitTitle } from '../components/platform/ui'
import { MAQASID } from '../lib/taxonomy'
import { useDocumentTitle } from '../lib/hooks'

interface Step {
  icon: LucideIcon
  title: string
  body: string
}

function Steps({ steps }: { steps: Step[] }) {
  return (
    <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
      {steps.map((s, i) => (
        <Reveal key={s.title} delay={i * 0.06}>
          <div className="frost-card glow-hover h-full rounded-3xl p-6">
            <div className="flex items-center justify-between">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-100 text-brand-700">
                <s.icon size={20} />
              </span>
              <span className="font-numeric text-3xl font-light text-brand-900/15">0{i + 1}</span>
            </div>
            <h3 className="mt-5 text-lg font-semibold text-ink">{s.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-smoke-300">{s.body}</p>
          </div>
        </Reveal>
      ))}
    </div>
  )
}

function CtaBand({ title, body, to, label, gold = false }: { title: string; body: string; to: string; label: string; gold?: boolean }) {
  return (
    <section className="px-6 py-24 lg:px-10">
      <Reveal>
        <div
          className="mx-auto max-w-5xl overflow-hidden rounded-[2rem] p-10 text-center text-white lg:p-16"
          style={{ background: gold ? 'linear-gradient(135deg,#4f461a,#85772f 55%,#d2c48a)' : 'linear-gradient(135deg,#14214a,#2d4785 55%,#9db2e6)' }}
        >
          <h2 className="mx-auto max-w-2xl text-3xl font-light text-white lg:text-4xl">{title}</h2>
          <p className="mx-auto mt-4 max-w-xl text-white/80">{body}</p>
          <Link to={to} className="mt-8 inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-brand-800 shadow-lg transition hover:scale-[1.02]">
            {label} <ArrowRight size={16} />
          </Link>
        </div>
      </Reveal>
    </section>
  )
}

export function ForInvestors() {
  useDocumentTitle('For investors')
  return (
    <>
      <SplitPageHero
        eyebrow="For investors"
        title="Invest by what you believe in."
        description="Build a profile around your madhhab, your Maqasid priorities and the UN goals you care about. We screen every local startup and rank them for you — then introduce you directly to the founders."
      />

      <section className="pb-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <Reveal className="max-w-2xl">
            <SplitTitle as="h2" light="Personalised on" bold="four layers" className="text-3xl text-ink lg:text-4xl" />
          </Reveal>
          <div className="mt-10 grid gap-5 lg:grid-cols-4">
            {[
              { icon: BadgeCheck, title: 'Shariah orientation', body: 'Choose Hanafi, Shafi’i, Maliki, Hanbali or our board’s consensus — and how strict your halal threshold should be.' },
              { icon: Compass, title: 'Maqasid al-Shariah', body: 'Prioritise faith, life, intellect, family or wealth. Opportunities serving your priorities rise to the top.' },
              { icon: Target, title: 'UN SDGs', body: 'Pick up to five Sustainable Development Goals and see exactly which goals each business advances.' },
              { icon: Scale, title: 'Risk & horizon', body: 'Your risk appetite, timeline and experience shape how many opportunities we suggest at once.' },
            ].map((c, i) => (
              <Reveal key={c.title} delay={i * 0.06}>
                <div className="frost-card h-full rounded-3xl p-6">
                  <c.icon size={22} className="text-gold-500" />
                  <h3 className="mt-4 text-lg font-semibold text-ink">{c.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-smoke-300">{c.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-white/70 bg-white/35 py-20">
        <div className="mx-auto grid max-w-7xl px-6 lg:px-10 items-center gap-12 lg:grid-cols-2">
          <Reveal>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-gold-300">Halal is a ratio, not a label</p>
            <h2 className="mt-3 text-3xl font-light text-ink lg:text-4xl">See exactly why each business is — or isn’t — halal.</h2>
            <p className="mt-4 leading-relaxed text-smoke-300">
              Every listing shows its halal revenue share, interest-bearing debt and assets against AAOIFI-style thresholds,
              any purification you’d owe, and the Shariah Board’s verdict. Nothing is hidden behind a badge.
            </p>
            <Link to="/sharia" className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:underline">
              Our screening methodology <ArrowRight size={15} />
            </Link>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="grid grid-cols-5 gap-2">
              {MAQASID.map((m) => (
                <div key={m.key} className="flex h-44 flex-col justify-end rounded-2xl p-3 text-white" style={{ background: 'linear-gradient(170deg,#2b3247,#4b5068 50%,#9aa0b0 140%)' }}>
                  <span dir="rtl" className="text-sm text-white/40">
                    {m.arabic}
                  </span>
                  <span className="mt-1 text-sm font-light leading-tight">{m.name}</span>
                </div>
              ))}
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {Array.from({ length: 17 }, (_, i) => (
                <SdgBadge key={i} id={i + 1} size="md" />
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <Reveal className="max-w-2xl">
            <SplitTitle as="h2" light="How it" bold="works" className="text-3xl text-ink lg:text-4xl" />
          </Reveal>
          <div className="mt-10">
            <Steps
              steps={[
                { icon: UserPlus, title: 'Create your profile', body: 'Sign up, accept our disclosures, and set your Shariah and impact preferences in about three minutes.' },
                { icon: Sparkles, title: 'Get matched', body: 'We rank every screened opportunity for you and highlight your top two, with plain-language reasons.' },
                { icon: Handshake, title: 'Express interest', body: 'One tap shares your details with the founders and reveals theirs. No money moves through TharwaQa.' },
                { icon: ClipboardList, title: 'Track your journey', body: 'Follow each conversation step by step — contacted, in discussion, completed — and watch your impact build.' },
              ]}
            />
          </div>
          <Reveal className="mt-10 rounded-3xl border border-brand-900/8 bg-white/50 p-6 text-sm leading-relaxed text-smoke-300">
            <p className="flex items-center gap-2 font-semibold text-ink">
              <Ban size={16} className="text-rose-600" /> What TharwaQa doesn’t do in Phase 1
            </p>
            <p className="mt-2">
              We don’t hold or move funds, execute investments, draft contracts or give personal financial advice. Due diligence
              and agreements happen directly between you and the business.
            </p>
          </Reveal>
        </div>
      </section>

      <CtaBand title="Find the businesses that share your values." body="Create your investor profile and see your personal matches today." to="/signup?role=investor" label="Create investor profile" />
    </>
  )
}

export function ForStartups() {
  useDocumentTitle('For startups')
  return (
    <>
      <SplitPageHero
        eyebrow="For startups & SMEs"
        title="Get in front of investors who share your values."
        description="List your business on Qatar’s Sharia-first discovery platform. We screen you, show your impact through Maqasid al-Shariah and the UN SDGs, and introduce you to investors who are genuinely aligned."
      />

      <section className="pb-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="grid gap-5 lg:grid-cols-3">
            {[
              { icon: ShieldCheck, title: 'Shariah recognition', body: 'A transparent screening reviewed by our Shariah Board — a credential you can point to with every investor conversation.' },
              { icon: Heart, title: 'Your impact, visible', body: 'Maqasid scores, SDG badges and impact metrics show investors what your business does for Qatar, not just its numbers.' },
              { icon: Mail, title: 'Warm introductions', body: 'Investors who express interest arrive with their profile, intended range and message — straight to your dashboard and inbox.' },
            ].map((c, i) => (
              <Reveal key={c.title} delay={i * 0.06}>
                <div className="frost-card h-full rounded-3xl p-7">
                  <span className="btn-gold grid h-11 w-11 place-items-center rounded-xl">
                    <c.icon size={20} />
                  </span>
                  <h3 className="mt-5 text-xl font-semibold text-ink">{c.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-smoke-300">{c.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-white/70 bg-white/35 py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <Reveal className="max-w-2xl">
            <SplitTitle as="h2" light="From sign-up to" bold="live listing" className="text-3xl text-ink lg:text-4xl" />
          </Reveal>
          <div className="mt-10">
            <Steps
              steps={[
                { icon: UserPlus, title: 'Create your account', body: 'Sign up as a startup and build your listing — save a draft and come back any time.' },
                { icon: FileSearch, title: 'Disclose & submit', body: 'Share your revenue mix, financing and contract preferences, plus your impact. Then submit for review.' },
                { icon: BadgeCheck, title: 'Shariah review', body: 'Our team and Shariah Board verify your figures, may request documents, and set your screening status.' },
                { icon: Megaphone, title: 'Go live', body: 'Your listing is published and matched to aligned investors, who can express interest directly.' },
              ]}
            />
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="mx-auto grid max-w-7xl px-6 lg:px-10 gap-10 lg:grid-cols-2">
          <Reveal>
            <h2 className="text-3xl font-light text-ink">What we look for</h2>
            <ul className="mt-6 space-y-3 text-sm text-smoke-100">
              {[
                'At least 95% of revenue from permissible activities',
                'Interest-bearing debt below 30% of total assets',
                'Interest-bearing cash and securities below 30% of total assets',
                'A real business model and basic operational track record',
                'Clear contribution to at least one Maqasid and one SDG',
                'Registered in Qatar (GCC businesses coming later)',
              ].map((x) => (
                <li key={x} className="flex gap-3 rounded-2xl bg-white/60 px-4 py-3">
                  <BadgeCheck size={18} className="shrink-0 text-emerald-600" /> {x}
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="frost-card rounded-3xl p-7">
              <h3 className="text-lg font-semibold text-ink">Not sure you qualify?</h3>
              <p className="mt-2 text-sm leading-relaxed text-smoke-300">
                Businesses slightly above a threshold may still list with a purification note, or receive guidance from our
                Shariah Board on restructuring — for example replacing a conventional overdraft with a Murabaha facility.
                Start a draft and we’ll tell you where you stand.
              </p>
              <Link to="/signup?role=startup" className="btn-gold mt-6 inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold">
                Start a draft listing <ArrowRight size={15} />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      <CtaBand gold title="Show investors what your business stands for." body="Create your startup account and build your listing in about 15 minutes." to="/signup?role=startup" label="List your startup" />
    </>
  )
}
