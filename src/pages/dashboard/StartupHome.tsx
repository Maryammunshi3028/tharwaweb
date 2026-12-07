import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, Eye, FileEdit, Handshake, Info, Mail, MessageSquare, Phone, Rocket, ShieldCheck } from 'lucide-react'
import { api } from '../../lib/api'
import { useAuth } from '../../context/AuthContext'
import { useDocumentTitle } from '../../lib/hooks'
import { LISTING_STATUS, SHARIAH_STATUS } from '../../lib/taxonomy'
import type { Interest, InterestStatus, Startup } from '../../lib/types'
import StartupCard from '../../components/platform/StartupCard'
import { EmptyState, Pill, Ring, SplitTitle, Spinner } from '../../components/platform/ui'

function completeness(s: Startup) {
  const checks = [
    s.tagline.length >= 10,
    s.description.length >= 120,
    !!s.website,
    s.contracts.length > 0,
    s.sdgs.length > 0,
    s.impactMetrics.length >= 2,
    s.whyInvest.length >= 2,
    s.risks.length > 0,
    s.founders.length > 0,
    !!s.fundingSought && !!s.useOfFunds,
  ]
  return Math.round((checks.filter(Boolean).length / checks.length) * 100)
}

export function useMyStartup() {
  const { profile } = useAuth()
  const [startup, setStartup] = useState<Startup | null | undefined>(undefined)
  const [interests, setInterests] = useState<Interest[]>([])
  useEffect(() => {
    api.getMyStartup(profile!.id).then(async (res) => {
      setStartup(res?.startup ?? null)
      if (res) setInterests(await api.listInterestsForStartup(res.startup.id))
    })
  }, [profile])
  const updateInterest = async (id: string, status: InterestStatus) => {
    const updated = await api.updateInterestStatus(id, status)
    setInterests((cur) => cur.map((i) => (i.id === id ? updated : i)))
  }
  return { startup, interests, updateInterest }
}

const timeline = [
  { key: 'draft', label: 'Draft', icon: FileEdit },
  { key: 'pending', label: 'Submitted', icon: Rocket },
  { key: 'review', label: 'Shariah review', icon: ShieldCheck },
  { key: 'published', label: 'Live', icon: Eye },
] as const

export default function StartupHome() {
  useDocumentTitle('Startup dashboard')
  const { startup, interests, updateInterest } = useMyStartup()

  if (startup === undefined)
    return (
      <div className="grid place-items-center py-32 text-brand-700">
        <Spinner className="h-6 w-6" />
      </div>
    )

  if (!startup)
    return (
      <EmptyState icon={Rocket} title="You haven’t created a listing yet">
        <Link to="/startup/listing" className="btn-primary mt-4 inline-flex rounded-full px-5 py-2.5 text-sm font-semibold">
          Start your listing
        </Link>
      </EmptyState>
    )

  const st = LISTING_STATUS[startup.status]
  const stage = startup.status === 'published' ? 3 : startup.status === 'pending' ? 2 : startup.status === 'draft' ? 0 : 1
  const pct = completeness(startup)
  const open = interests.filter((i) => i.status !== 'closed' && i.status !== 'completed')

  return (
    <div className="space-y-8">
      <section className="frost-card rounded-3xl p-6 lg:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm text-smoke-300">Your listing</p>
            <h1 className="mt-1 text-3xl font-light text-ink">{startup.name}</h1>
            <div className="mt-3 flex flex-wrap gap-2">
              <Pill tone={st.tone}>{st.label}</Pill>
              <Pill tone={SHARIAH_STATUS[startup.shariah.status].tone}>{SHARIAH_STATUS[startup.shariah.status].label}</Pill>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to={`/opportunities/${startup.slug}`} className="btn-ghost inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium">
              <Eye size={15} /> {startup.status === 'published' ? 'View public page' : 'Preview'}
            </Link>
            <Link to="/startup/listing" className="btn-primary inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold">
              <FileEdit size={15} /> {startup.status === 'draft' ? 'Continue listing' : 'Edit listing'}
            </Link>
          </div>
        </div>

        {/* status timeline */}
        <ol className="mt-8 grid grid-cols-4 gap-2">
          {timeline.map((t, i) => {
            const done = i < stage || (i === stage && t.key === 'published')
            const current = i === stage && t.key !== 'published'
            return (
              <li key={t.key} className="flex flex-col items-center text-center">
                <div className="flex w-full items-center">
                  <span className={`h-0.5 flex-1 ${i === 0 ? 'opacity-0' : i <= stage ? 'bg-brand-600' : 'bg-brand-900/10'}`} />
                  <span
                    className={`grid h-11 w-11 place-items-center rounded-full ${
                      done ? 'bg-brand-700 text-white' : current ? 'bg-gold-100 text-gold-700 ring-2 ring-gold-400' : 'bg-white text-smoke-500 ring-1 ring-brand-900/10'
                    }`}
                  >
                    {done ? <Check size={18} /> : <t.icon size={18} />}
                  </span>
                  <span className={`h-0.5 flex-1 ${i === timeline.length - 1 ? 'opacity-0' : i < stage ? 'bg-brand-600' : 'bg-brand-900/10'}`} />
                </div>
                <span className={`mt-2 text-xs ${current || done ? 'font-medium text-ink' : 'text-smoke-500'}`}>{t.label}</span>
              </li>
            )
          })}
        </ol>

        {startup.status === 'draft' && (
          <p className="mt-6 flex gap-2 rounded-2xl bg-brand-50 p-4 text-sm text-brand-800">
            <Info size={16} className="mt-0.5 shrink-0" /> Your listing is a draft. Finish the remaining steps and submit it for review when ready.
          </p>
        )}
        {startup.status === 'pending' && (
          <p className="mt-6 flex gap-2 rounded-2xl bg-gold-100 p-4 text-sm text-gold-700">
            <Info size={16} className="mt-0.5 shrink-0" /> Our team and Shariah Board are reviewing your listing — usually within 5 working days.
            We’ll email you if we need supporting documents.
          </p>
        )}
        {(startup.status === 'changes_requested' || startup.status === 'rejected') && startup.adminNote && (
          <p className="mt-6 rounded-2xl bg-rose-50 p-4 text-sm text-rose-700">
            <b>Note from the TharwaQa team:</b> {startup.adminNote}
          </p>
        )}
      </section>

      <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
        <section>
          <div className="grid grid-cols-3 gap-3">
            <MiniStat label="Interests received" value={interests.length} icon={Handshake} />
            <MiniStat label="Open conversations" value={open.length} icon={MessageSquare} />
            <div className="frost-card flex flex-col items-center rounded-2xl p-4">
              <Ring value={pct} size={56} stroke={6} label={`${pct}%`} />
              <p className="mt-1 text-center text-[11px] text-smoke-300">Profile complete</p>
            </div>
          </div>

          <div className="mt-8 flex items-end justify-between">
            <SplitTitle as="h2" light="Investor" bold="Interest" className="text-2xl text-ink" />
            {interests.length > 3 && (
              <Link to="/startup/interests" className="text-sm font-medium text-brand-700 hover:underline">
                View all
              </Link>
            )}
          </div>
          <div className="mt-4">
            <InterestList interests={interests.slice(0, 3)} onUpdate={updateInterest} live={startup.status === 'published'} />
          </div>
        </section>

        <aside>
          <p className="mb-3 text-sm font-medium text-smoke-300">How investors see your card</p>
          <StartupCard startup={startup} />
        </aside>
      </div>
    </div>
  )
}

function MiniStat({ label, value, icon: Icon }: { label: string; value: number; icon: typeof Handshake }) {
  return (
    <div className="frost-card rounded-2xl p-4 text-center">
      <Icon size={18} className="mx-auto text-brand-600" />
      <p className="mt-2 font-numeric text-3xl font-light text-ink">{value}</p>
      <p className="text-[11px] text-smoke-300">{label}</p>
    </div>
  )
}

const startupActions: { status: InterestStatus; label: string }[] = [
  { status: 'contacted', label: 'Mark contacted' },
  { status: 'in_discussion', label: 'In discussion' },
  { status: 'closed', label: 'Close' },
]

export function InterestList({ interests, onUpdate, live }: { interests: Interest[]; onUpdate: (id: string, s: InterestStatus) => void; live: boolean }) {
  if (interests.length === 0)
    return (
      <EmptyState icon={Handshake} title="No investor interest yet">
        {live
          ? 'When an investor expresses interest, you’ll see their details and message here, and we’ll notify you by email.'
          : 'Once your listing is live, investors who express interest will appear here.'}
      </EmptyState>
    )
  return (
    <div className="space-y-3">
      {interests.map((i) => (
        <article key={i.id} className="frost-card rounded-2xl p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="font-semibold text-ink">{i.investorName}</p>
              <p className="text-xs text-smoke-300">
                {new Date(i.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })} · considering {i.intendedRange}
              </p>
            </div>
            <Pill tone={i.status === 'closed' ? 'grey' : i.status === 'submitted' ? 'gold' : 'blue'}>
              {i.status === 'submitted' ? 'New' : i.status.replace('_', ' ')}
            </Pill>
          </div>
          {i.message && <p className="mt-3 rounded-xl bg-white/70 p-3 text-sm italic text-smoke-100">“{i.message}”</p>}
          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
              <a href={`mailto:${i.investorEmail}`} className="inline-flex items-center gap-1.5 text-brand-700 hover:underline">
                <Mail size={14} /> {i.investorEmail}
              </a>
              {i.investorPhone && (
                <a href={`tel:${i.investorPhone.replace(/\s/g, '')}`} className="inline-flex items-center gap-1.5 text-brand-700 hover:underline">
                  <Phone size={14} /> {i.investorPhone}
                </a>
              )}
            </div>
            {i.status !== 'closed' && i.status !== 'completed' && (
              <div className="flex flex-wrap gap-1.5">
                {startupActions
                  .filter((a) => a.status !== i.status)
                  .map((a) => (
                    <button
                      key={a.status}
                      type="button"
                      onClick={() => onUpdate(i.id, a.status)}
                      className={a.status === 'closed' ? 'rounded-full px-3 py-1.5 text-xs text-smoke-500 hover:text-rose-600' : 'btn-ghost rounded-full px-3 py-1.5 text-xs font-medium'}
                    >
                      {a.label}
                    </button>
                  ))}
              </div>
            )}
          </div>
        </article>
      ))}
    </div>
  )
}
