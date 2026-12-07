import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Handshake, Search, Users } from 'lucide-react'
import { useDocumentTitle } from '../../lib/hooks'
import { HALAL_TOLERANCE, INTEREST_STEPS, maqasidByKey } from '../../lib/taxonomy'
import type { InterestStatus, Role } from '../../lib/types'
import { EmptyState, Pill, SplitTitle, Spinner } from '../../components/platform/ui'
import { fmtDate, useAdminData } from './AdminOverview'

function Loading() {
  return (
    <div className="grid place-items-center py-32 text-brand-700">
      <Spinner className="h-6 w-6" />
    </div>
  )
}

export function AdminUsers() {
  useDocumentTitle('Users')
  const { profiles, startups, interests, error } = useAdminData()
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState('')
  const role = (params.get('role') as Role | null) ?? 'all'

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    return (profiles ?? [])
      .filter((p) => role === 'all' || p.role === role)
      .filter((p) => !q || `${p.fullName} ${p.email} ${p.organisation ?? ''}`.toLowerCase().includes(q))
  }, [profiles, role, query])

  if (error) return <EmptyState icon={Users} title="Couldn’t load users">{error}</EmptyState>
  if (!profiles || !startups || !interests) return <Loading />

  const listingByOwner = new Map(startups.filter((s) => s.ownerId).map((s) => [s.ownerId, s]))
  const interestCount = (id: string) => interests.filter((i) => i.investorId === id).length

  return (
    <div>
      <SplitTitle light="Platform" bold="Users" className="text-3xl text-ink" />
      <p className="mt-1 text-sm text-smoke-300">Everyone who has signed up. To make someone an admin, change their role in Supabase (see supabase/README.md).</p>

      <div className="frost-card mt-6 flex flex-col gap-3 rounded-2xl p-3 lg:flex-row lg:items-center">
        <label className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-smoke-500" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by name, email or company" className="field !rounded-xl !py-2.5 pl-10" />
        </label>
        <div className="flex flex-wrap gap-1.5">
          {(['all', 'investor', 'startup', 'admin'] as const).map((r) => (
            <button key={r} type="button" className="chip capitalize" data-active={role === r} onClick={() => setParams(r === 'all' ? {} : { role: r }, { replace: true })}>
              {r === 'all' ? 'All' : `${r}s`} <span className="opacity-60">{r === 'all' ? profiles.length : profiles.filter((p) => p.role === r).length}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="frost-card mt-5 overflow-x-auto rounded-3xl">
        <table className="w-full min-w-[820px] text-left text-sm">
          <thead>
            <tr className="border-b border-brand-900/8 text-xs text-smoke-500">
              <th className="px-5 py-3 font-medium">Name</th>
              <th className="px-3 py-3 font-medium">Role</th>
              <th className="px-3 py-3 font-medium">Profile</th>
              <th className="px-3 py-3 font-medium">Activity</th>
              <th className="px-5 py-3 font-medium">Joined</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => {
              const listing = listingByOwner.get(p.id)
              const prefs = p.preferences
              return (
                <tr key={p.id} className="border-b border-brand-900/6 align-top last:border-0 hover:bg-white/50">
                  <td className="px-5 py-3">
                    <p className="font-semibold text-ink">{p.fullName || '—'}</p>
                    <a href={`mailto:${p.email}`} className="text-xs text-brand-700 hover:underline">
                      {p.email}
                    </a>
                    {p.phone && <p className="text-xs text-smoke-300">{p.phone}</p>}
                  </td>
                  <td className="px-3 py-3">
                    <Pill tone={p.role === 'admin' ? 'gold' : p.role === 'startup' ? 'green' : 'blue'}>{p.role}</Pill>
                  </td>
                  <td className="px-3 py-3 text-xs text-smoke-300">
                    {!p.onboarded ? (
                      <Pill tone="grey">Onboarding not finished</Pill>
                    ) : p.role === 'investor' && prefs ? (
                      <>
                        <p>{prefs.maqasid.map((k) => maqasidByKey[k].name).join(', ') || 'No Maqasid priority'}</p>
                        <p>
                          {HALAL_TOLERANCE.find((t) => t.key === prefs.halalTolerance)?.name} · {prefs.risk} risk · SDG {prefs.sdgs.join(', ') || '—'}
                        </p>
                      </>
                    ) : p.role === 'startup' ? (
                      listing ? (
                        <Link to={`/admin/startups/${listing.id}`} className="text-brand-700 hover:underline">
                          {listing.name}
                        </Link>
                      ) : (
                        p.organisation ?? 'No listing yet'
                      )
                    ) : (
                      'TharwaQa team'
                    )}
                  </td>
                  <td className="px-3 py-3 text-xs text-smoke-300">
                    {p.role === 'investor' ? `${interestCount(p.id)} interests` : p.role === 'startup' && listing ? `${interests.filter((i) => i.startupId === listing.id).length} interests received` : '—'}
                  </td>
                  <td className="px-5 py-3 text-xs text-smoke-300">{fmtDate(p.createdAt)}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
        {rows.length === 0 && <p className="p-8 text-center text-sm text-smoke-300">No users match.</p>}
      </div>
    </div>
  )
}

const statusTone: Record<InterestStatus, 'gold' | 'blue' | 'green' | 'grey'> = {
  submitted: 'gold',
  contacted: 'blue',
  in_discussion: 'blue',
  completed: 'green',
  closed: 'grey',
}

export function AdminInterests() {
  useDocumentTitle('Interests')
  const { interests, startups, error } = useAdminData()
  const [filter, setFilter] = useState<InterestStatus | 'all'>('all')

  if (error) return <EmptyState icon={Handshake} title="Couldn’t load interests">{error}</EmptyState>
  if (!interests || !startups) return <Loading />

  const byId = new Map(startups.map((s) => [s.id, s]))
  const rows = interests.filter((i) => filter === 'all' || i.status === filter)
  const label = (st: InterestStatus) => (st === 'closed' ? 'Closed' : (INTEREST_STEPS.find((x) => x.key === st)?.label ?? st))

  return (
    <div>
      <SplitTitle light="Expressions of" bold="Interest" className="text-3xl text-ink" />
      <p className="mt-1 text-sm text-smoke-300">Every introduction made on the platform — your audit trail of who connected with whom, and how far it went.</p>

      <div className="mt-6 flex flex-wrap gap-1.5">
        {(['all', 'submitted', 'contacted', 'in_discussion', 'completed', 'closed'] as const).map((k) => (
          <button key={k} type="button" className="chip" data-active={filter === k} onClick={() => setFilter(k)}>
            {k === 'all' ? 'All' : label(k)} <span className="opacity-60">{k === 'all' ? interests.length : interests.filter((i) => i.status === k).length}</span>
          </button>
        ))}
      </div>

      {rows.length === 0 ? (
        <div className="mt-5">
          <EmptyState icon={Handshake} title="No expressions of interest yet" />
        </div>
      ) : (
        <div className="frost-card mt-5 overflow-x-auto rounded-3xl">
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead>
              <tr className="border-b border-brand-900/8 text-xs text-smoke-500">
                <th className="px-5 py-3 font-medium">Investor</th>
                <th className="px-3 py-3 font-medium">Startup</th>
                <th className="px-3 py-3 font-medium">Considering</th>
                <th className="px-3 py-3 font-medium">Message</th>
                <th className="px-3 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Sent</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((i) => {
                const s = byId.get(i.startupId)
                return (
                  <tr key={i.id} className="border-b border-brand-900/6 align-top last:border-0 hover:bg-white/50">
                    <td className="px-5 py-3">
                      <p className="font-semibold text-ink">{i.investorName}</p>
                      <a href={`mailto:${i.investorEmail}`} className="text-xs text-brand-700 hover:underline">
                        {i.investorEmail}
                      </a>
                    </td>
                    <td className="px-3 py-3">
                      {s ? (
                        <Link to={`/admin/startups/${s.id}`} className="font-medium text-brand-700 hover:underline">
                          {s.name}
                        </Link>
                      ) : (
                        <span className="text-smoke-500">Removed</span>
                      )}
                    </td>
                    <td className="px-3 py-3 text-xs text-smoke-300">{i.intendedRange}</td>
                    <td className="max-w-xs px-3 py-3 text-xs text-smoke-300">{i.message ? <span className="line-clamp-2">“{i.message}”</span> : '—'}</td>
                    <td className="px-3 py-3">
                      <Pill tone={statusTone[i.status]}>{label(i.status)}</Pill>
                      <p className="mt-1 text-[11px] text-smoke-500">{i.history.length} update{i.history.length === 1 ? '' : 's'}</p>
                    </td>
                    <td className="px-5 py-3 text-xs text-smoke-300">{fmtDate(i.createdAt)}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
