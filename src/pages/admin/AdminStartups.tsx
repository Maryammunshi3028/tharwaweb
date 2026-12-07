import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Eye, ListChecks, Plus, Search, Star } from 'lucide-react'
import { api } from '../../lib/api'
import { useDocumentTitle } from '../../lib/hooks'
import { halalScore } from '../../lib/matching'
import { LISTING_STATUS, SHARIAH_STATUS } from '../../lib/taxonomy'
import type { ListingStatus, Startup } from '../../lib/types'
import { EmptyState, Logo, Pill, SdgBadge, SplitTitle, Spinner } from '../../components/platform/ui'
import { fmtDate, useAdminData } from './AdminOverview'

const tabs: { key: ListingStatus | 'all'; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'published', label: 'Live' },
  { key: 'pending', label: 'Pending review' },
  { key: 'changes_requested', label: 'Changes requested' },
  { key: 'draft', label: 'Drafts' },
  { key: 'rejected', label: 'Rejected' },
]

export default function AdminStartups({ reviewOnly = false }: { reviewOnly?: boolean }) {
  useDocumentTitle(reviewOnly ? 'Review queue' : 'Startups')
  const { startups, setStartups, error } = useAdminData()
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState('')
  const status = reviewOnly ? 'pending' : ((params.get('status') as ListingStatus | null) ?? 'all')
  const [busyId, setBusyId] = useState<string | null>(null)

  const rows = useMemo(() => {
    if (!startups) return []
    const q = query.trim().toLowerCase()
    return startups
      .filter((s) => status === 'all' || s.status === status)
      .filter((s) => !q || `${s.name} ${s.sector} ${s.city}`.toLowerCase().includes(q))
      .sort((a, b) => (reviewOnly ? a.updatedAt.localeCompare(b.updatedAt) : b.updatedAt.localeCompare(a.updatedAt)))
  }, [startups, status, query, reviewOnly])

  const quickSave = async (s: Startup, patch: Partial<Startup>) => {
    setBusyId(s.id)
    try {
      const saved = await api.adminSaveStartup({ ...s, ...patch }, null)
      setStartups((cur) => cur?.map((x) => (x.id === saved.id ? saved : x)) ?? null)
    } finally {
      setBusyId(null)
    }
  }

  if (error) return <EmptyState icon={ListChecks} title="Couldn’t load startups">{error}</EmptyState>
  if (!startups)
    return (
      <div className="grid place-items-center py-32 text-brand-700">
        <Spinner className="h-6 w-6" />
      </div>
    )

  const count = (k: ListingStatus | 'all') => (k === 'all' ? startups.length : startups.filter((s) => s.status === k).length)

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          {reviewOnly ? (
            <SplitTitle light="Review" bold="Queue" className="text-3xl text-ink" />
          ) : (
            <SplitTitle light="All" bold="Startups" className="text-3xl text-ink" />
          )}
          <p className="mt-1 text-sm text-smoke-300">
            {reviewOnly
              ? 'Submissions waiting for you and the Shariah Board, oldest first. Open one to verify the figures, set the Shariah verdict and publish.'
              : 'Every listing on the platform — add your own, edit any field, feature or unpublish.'}
          </p>
        </div>
        <Link to="/admin/startups/new" className="btn-primary inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold">
          <Plus size={16} /> Add startup
        </Link>
      </div>

      <div className="frost-card mt-6 flex flex-col gap-3 rounded-2xl p-3 lg:flex-row lg:items-center">
        <label className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-smoke-500" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by name, sector or city" className="field !rounded-xl !py-2.5 pl-10" />
        </label>
        {!reviewOnly && (
          <div className="flex flex-wrap gap-1.5">
            {tabs.map((t) => (
              <button
                key={t.key}
                type="button"
                className="chip"
                data-active={status === t.key}
                onClick={() => setParams(t.key === 'all' ? {} : { status: t.key }, { replace: true })}
              >
                {t.label} <span className="opacity-60">{count(t.key)}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="mt-5">
        {rows.length === 0 ? (
          <EmptyState icon={ListChecks} title={reviewOnly ? 'The review queue is empty' : 'No startups match'}>
            {reviewOnly ? 'New submissions from founders will appear here.' : 'Try another filter, or add a startup yourself.'}
          </EmptyState>
        ) : (
          <div className="frost-card overflow-x-auto rounded-3xl">
            <table className="w-full min-w-[880px] text-left text-sm">
              <thead>
                <tr className="border-b border-brand-900/8 text-xs text-smoke-500">
                  <th className="px-5 py-3 font-medium">Startup</th>
                  <th className="px-3 py-3 font-medium">Listing</th>
                  <th className="px-3 py-3 font-medium">Shariah</th>
                  <th className="px-3 py-3 font-medium">Halal</th>
                  <th className="px-3 py-3 font-medium">SDGs</th>
                  <th className="px-3 py-3 font-medium">Updated</th>
                  <th className="px-3 py-3 font-medium">Featured</th>
                  <th className="px-5 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((s) => {
                  const ls = LISTING_STATUS[s.status]
                  const sh = SHARIAH_STATUS[s.shariah.status]
                  const busy = busyId === s.id
                  return (
                    <tr key={s.id} className="border-b border-brand-900/6 last:border-0 hover:bg-white/50">
                      <td className="px-5 py-3">
                        <Link to={`/admin/startups/${s.id}`} className="flex items-center gap-3">
                          <Logo name={s.name} sector={s.sector} size={38} />
                          <span>
                            <span className="block font-semibold text-ink">{s.name}</span>
                            <span className="block text-xs text-smoke-300">
                              {s.sector} · {s.city} {s.ownerId ? '' : '· added by admin'}
                            </span>
                          </span>
                        </Link>
                      </td>
                      <td className="px-3 py-3">
                        <Pill tone={ls.tone}>{ls.label}</Pill>
                      </td>
                      <td className="px-3 py-3">
                        <Pill tone={sh.tone}>{sh.label}</Pill>
                      </td>
                      <td className="px-3 py-3 font-numeric text-ink">{halalScore(s)}</td>
                      <td className="px-3 py-3">
                        <div className="flex gap-1">
                          {s.sdgs.slice(0, 4).map((g) => (
                            <SdgBadge key={g} id={g} />
                          ))}
                        </div>
                      </td>
                      <td className="px-3 py-3 text-xs text-smoke-300">{fmtDate(s.updatedAt)}</td>
                      <td className="px-3 py-3">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => quickSave(s, { featured: !s.featured })}
                          aria-pressed={!!s.featured}
                          aria-label={s.featured ? 'Remove from featured' : 'Feature this startup'}
                          className="grid h-8 w-8 place-items-center rounded-full hover:bg-gold-100"
                        >
                          <Star size={16} className={s.featured ? 'fill-gold-400 text-gold-500' : 'text-smoke-500'} />
                        </button>
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex items-center justify-end gap-1.5">
                          {s.status === 'published' ? (
                            <button type="button" disabled={busy} onClick={() => quickSave(s, { status: 'draft' })} className="rounded-full px-3 py-1.5 text-xs text-smoke-300 hover:text-rose-600">
                              Unpublish
                            </button>
                          ) : (
                            s.status !== 'pending' && (
                              <button type="button" disabled={busy} onClick={() => quickSave(s, { status: 'published' })} className="rounded-full px-3 py-1.5 text-xs font-medium text-emerald-700 hover:bg-emerald-50">
                                Publish
                              </button>
                            )
                          )}
                          <Link to={`/opportunities/${s.slug}`} className="grid h-8 w-8 place-items-center rounded-full text-smoke-300 hover:bg-white" aria-label={`View ${s.name}`} title="View page">
                            <Eye size={15} />
                          </Link>
                          <Link to={`/admin/startups/${s.id}`} className={`${s.status === 'pending' ? 'btn-primary' : 'btn-ghost'} rounded-full px-4 py-1.5 text-xs font-semibold`}>
                            {s.status === 'pending' ? 'Review' : 'Edit'}
                          </Link>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
