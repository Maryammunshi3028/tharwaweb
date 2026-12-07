import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, Handshake, Mail, Phone } from 'lucide-react'
import { api } from '../../lib/api'
import { useAuth } from '../../context/AuthContext'
import { useDocumentTitle, usePublishedStartups } from '../../lib/hooks'
import { INTEREST_STEPS } from '../../lib/taxonomy'
import type { Interest, InterestStatus, StartupContact } from '../../lib/types'
import { EmptyState, Logo, Pill, SplitTitle, Spinner } from '../../components/platform/ui'

export default function InvestorInterests() {
  useDocumentTitle('My interests')
  const { profile } = useAuth()
  const { startups } = usePublishedStartups()
  const [interests, setInterests] = useState<Interest[] | null>(null)
  const [contacts, setContacts] = useState<Record<string, StartupContact | null>>({})

  useEffect(() => {
    api.listMyInterests(profile!.id).then(async (list) => {
      setInterests(list.sort((a, b) => b.createdAt.localeCompare(a.createdAt)))
      const entries = await Promise.all(list.map(async (i) => [i.startupId, await api.getContact(i.startupId).catch(() => null)] as const))
      setContacts(Object.fromEntries(entries))
    })
  }, [profile])

  const update = async (id: string, status: InterestStatus) => {
    const updated = await api.updateInterestStatus(id, status)
    setInterests((cur) => cur?.map((i) => (i.id === id ? updated : i)) ?? null)
  }

  if (!interests || !startups)
    return (
      <div className="grid place-items-center py-32 text-brand-700">
        <Spinner className="h-6 w-6" />
      </div>
    )

  const byId = new Map(startups.map((s) => [s.id, s]))

  return (
    <div>
      <SplitTitle light="My" bold="Interests" className="text-3xl text-ink" />
      <p className="mt-2 max-w-2xl text-sm text-smoke-300">
        A stepwise record of every Expression of Interest. Discussions, due diligence and agreements happen directly with the
        founders — update the status here to keep your own record.
      </p>

      <div className="mt-8 space-y-5">
        {interests.length === 0 && (
          <EmptyState icon={Handshake} title="You haven’t expressed interest yet">
            <Link to="/dashboard/explore" className="font-medium text-brand-700 hover:underline">
              Explore opportunities
            </Link>{' '}
            and press <b>Express interest</b> on any listing.
          </EmptyState>
        )}
        {interests.map((i) => {
          const s = byId.get(i.startupId)
          const c = contacts[i.startupId]
          const idx = INTEREST_STEPS.findIndex((x) => x.key === i.status)
          const closed = i.status === 'closed'
          return (
            <article key={i.id} className="frost-card rounded-3xl p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-center gap-4">
                  {s && <Logo name={s.name} sector={s.sector} size={52} />}
                  <div>
                    {s ? (
                      <Link to={`/opportunities/${s.slug}`} className="text-lg font-semibold text-ink hover:text-brand-700">
                        {s.name}
                      </Link>
                    ) : (
                      <p className="text-lg font-semibold text-ink">Listing no longer available</p>
                    )}
                    <p className="text-xs text-smoke-300">
                      Sent {new Date(i.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })} · considering{' '}
                      {i.intendedRange}
                    </p>
                  </div>
                </div>
                {closed ? <Pill tone="grey">Closed</Pill> : <Pill tone={i.status === 'completed' ? 'green' : 'blue'}>{INTEREST_STEPS[idx]?.label}</Pill>}
              </div>

              {/* Stepper */}
              <ol className={`mt-6 grid gap-3 sm:grid-cols-4 ${closed ? 'opacity-50' : ''}`}>
                {INTEREST_STEPS.map((step, k) => {
                  const done = k < idx || (k === idx && step.key === 'completed')
                  const current = k === idx
                  return (
                    <li key={step.key} className={`rounded-2xl p-3 ${current ? 'bg-brand-50 ring-1 ring-brand-500/30' : 'bg-white/50'}`}>
                      <span
                        className={`grid h-6 w-6 place-items-center rounded-full text-[11px] ${
                          done || current ? 'bg-brand-700 text-white' : 'bg-white text-smoke-500 ring-1 ring-brand-900/10'
                        }`}
                      >
                        {done ? <Check size={12} /> : k + 1}
                      </span>
                      <p className="mt-2 text-sm font-medium text-ink">{step.label}</p>
                      <p className="mt-0.5 text-[11px] leading-snug text-smoke-300">{step.description}</p>
                    </li>
                  )
                })}
              </ol>

              <div className="mt-5 flex flex-col gap-4 border-t border-brand-900/8 pt-5 md:flex-row md:items-center md:justify-between">
                {c ? (
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm">
                    <span className="font-medium text-ink">{c.contactName}</span>
                    <a href={`mailto:${c.email}`} className="inline-flex items-center gap-1.5 text-brand-700 hover:underline">
                      <Mail size={14} /> {c.email}
                    </a>
                    {c.phone && (
                      <a href={`tel:${c.phone.replace(/\s/g, '')}`} className="inline-flex items-center gap-1.5 text-brand-700 hover:underline">
                        <Phone size={14} /> {c.phone}
                      </a>
                    )}
                  </div>
                ) : (
                  <span className="text-sm text-smoke-500">Contact details loading…</span>
                )}
                {!closed && i.status !== 'completed' && (
                  <div className="flex flex-wrap gap-2">
                    {i.status === 'submitted' && (
                      <button type="button" onClick={() => update(i.id, 'contacted')} className="btn-ghost rounded-full px-4 py-2 text-xs font-medium">
                        Mark contacted
                      </button>
                    )}
                    {(i.status === 'submitted' || i.status === 'contacted') && (
                      <button type="button" onClick={() => update(i.id, 'in_discussion')} className="btn-ghost rounded-full px-4 py-2 text-xs font-medium">
                        In discussion
                      </button>
                    )}
                    <button type="button" onClick={() => update(i.id, 'completed')} className="btn-primary rounded-full px-4 py-2 text-xs font-semibold">
                      Mark completed
                    </button>
                    <button type="button" onClick={() => update(i.id, 'closed')} className="rounded-full px-3 py-2 text-xs text-smoke-500 hover:text-rose-600">
                      Withdraw
                    </button>
                  </div>
                )}
              </div>
            </article>
          )
        })}
      </div>
    </div>
  )
}
