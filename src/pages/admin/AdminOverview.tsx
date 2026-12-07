import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Building2, CheckCircle2, Clock, FileEdit, Handshake, Plus, TrendingUp, Users } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { api } from '../../lib/api'
import { useDocumentTitle } from '../../lib/hooks'
import { SECTORS, SHARIAH_STATUS } from '../../lib/taxonomy'
import type { Interest, Profile, ShariahStatus, Startup } from '../../lib/types'
import { EmptyState, Logo, Pill, SplitTitle, Spinner } from '../../components/platform/ui'

export function useAdminData() {
  const [startups, setStartups] = useState<Startup[] | null>(null)
  const [profiles, setProfiles] = useState<Profile[] | null>(null)
  const [interests, setInterests] = useState<Interest[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  useEffect(() => {
    Promise.all([api.adminListStartups(), api.adminListProfiles(), api.adminListInterests()])
      .then(([s, p, i]) => {
        setStartups(s)
        setProfiles(p)
        setInterests(i)
      })
      .catch((e: Error) => setError(e.message))
  }, [])
  return { startups, profiles, interests, setStartups, error }
}

export function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

export default function AdminOverview() {
  useDocumentTitle('Admin')
  const { startups, profiles, interests, error } = useAdminData()

  if (error) return <EmptyState icon={Building2} title="Couldn’t load admin data">{error}</EmptyState>
  if (!startups || !profiles || !interests)
    return (
      <div className="grid place-items-center py-32 text-brand-700">
        <Spinner className="h-6 w-6" />
      </div>
    )

  const live = startups.filter((s) => s.status === 'published')
  const pending = startups.filter((s) => s.status === 'pending')
  const drafts = startups.filter((s) => s.status === 'draft' || s.status === 'changes_requested')
  const investors = profiles.filter((p) => p.role === 'investor')
  const founders = profiles.filter((p) => p.role === 'startup')
  const openInterests = interests.filter((i) => i.status !== 'closed' && i.status !== 'completed')
  const byId = new Map(startups.map((s) => [s.id, s]))

  const shariahMix = (Object.keys(SHARIAH_STATUS) as ShariahStatus[]).map((k) => ({ key: k, count: live.filter((s) => s.shariah.status === k).length }))
  const sectorMix = SECTORS.map((sec) => ({ sector: sec, count: live.filter((s) => s.sector === sec).length })).filter((x) => x.count > 0)
  const maxSector = Math.max(1, ...sectorMix.map((x) => x.count))

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <SplitTitle light="Admin" bold="Overview" className="text-3xl text-ink" />
          <p className="mt-1 text-sm text-smoke-300">Curate listings, review Shariah screenings and watch connections form.</p>
        </div>
        <Link to="/admin/startups/new" className="btn-primary inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold">
          <Plus size={16} /> Add startup
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        <Tile icon={CheckCircle2} label="Live listings" value={live.length} to="/admin/startups?status=published" />
        <Tile icon={Clock} label="Awaiting review" value={pending.length} to="/admin/review" highlight={pending.length > 0} />
        <Tile icon={FileEdit} label="Drafts & changes" value={drafts.length} to="/admin/startups?status=draft" />
        <Tile icon={TrendingUp} label="Investors" value={investors.length} to="/admin/users?role=investor" />
        <Tile icon={Building2} label="Startup accounts" value={founders.length} to="/admin/users?role=startup" />
        <Tile icon={Handshake} label="Open interests" value={openInterests.length} to="/admin/interests" />
      </div>

      <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <section className="frost-card rounded-3xl p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-medium text-ink">Review queue</h2>
            <Link to="/admin/review" className="text-sm font-medium text-brand-700 hover:underline">
              Open queue
            </Link>
          </div>
          <div className="mt-4 space-y-2">
            {pending.length === 0 && <p className="rounded-2xl bg-white/60 p-5 text-sm text-smoke-300">Nothing waiting — every submission has been reviewed.</p>}
            {pending.slice(0, 5).map((s) => (
              <Link key={s.id} to={`/admin/startups/${s.id}`} className="flex items-center gap-4 rounded-2xl bg-white/60 p-3 transition hover:bg-white">
                <Logo name={s.name} sector={s.sector} size={42} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-ink">{s.name}</p>
                  <p className="truncate text-xs text-smoke-300">
                    {s.sector} · submitted {fmtDate(s.updatedAt)} · {s.shariah.halalRevenuePct}% halal revenue declared
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-sm font-medium text-brand-700">
                  Review <ArrowRight size={14} />
                </span>
              </Link>
            ))}
          </div>

          <h2 className="mt-8 text-lg font-medium text-ink">Latest expressions of interest</h2>
          <div className="mt-4 space-y-2">
            {interests.length === 0 && <p className="rounded-2xl bg-white/60 p-5 text-sm text-smoke-300">No interests yet.</p>}
            {interests.slice(0, 5).map((i) => (
              <div key={i.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-white/60 px-4 py-3 text-sm">
                <span>
                  <b className="text-ink">{i.investorName}</b> <span className="text-smoke-300">→</span> {byId.get(i.startupId)?.name ?? 'Removed listing'}
                </span>
                <span className="text-xs text-smoke-500">
                  {i.intendedRange} · {fmtDate(i.createdAt)}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-5">
          <div className="frost-card rounded-3xl p-6">
            <h2 className="text-lg font-medium text-ink">Live listings by Shariah status</h2>
            <div className="mt-4 space-y-2.5">
              {shariahMix.map((m) => (
                <div key={m.key} className="flex items-center justify-between">
                  <Pill tone={SHARIAH_STATUS[m.key].tone}>{SHARIAH_STATUS[m.key].label}</Pill>
                  <span className="font-numeric text-sm text-ink">{m.count}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="frost-card rounded-3xl p-6">
            <h2 className="text-lg font-medium text-ink">Live listings by sector</h2>
            <div className="mt-4 space-y-3">
              {sectorMix.length === 0 && <p className="text-sm text-smoke-500">No live listings yet.</p>}
              {sectorMix.map((m) => (
                <div key={m.sector}>
                  <div className="flex justify-between text-xs">
                    <span className="text-smoke-300">{m.sector}</span>
                    <span className="font-numeric text-ink">{m.count}</span>
                  </div>
                  <div className="mt-1 h-2 rounded-full bg-brand-900/8">
                    <div className="h-full rounded-full bg-gradient-to-r from-brand-700 to-brand-300" style={{ width: `${(m.count / maxSector) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="frost-card rounded-3xl p-6">
            <h2 className="flex items-center gap-2 text-lg font-medium text-ink">
              <Users size={18} className="text-brand-600" /> Newest members
            </h2>
            <ul className="mt-4 space-y-2 text-sm">
              {profiles.slice(0, 5).map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-2">
                  <span className="truncate text-ink">{p.fullName || p.email}</span>
                  <Pill tone={p.role === 'admin' ? 'gold' : p.role === 'startup' ? 'green' : 'blue'}>{p.role}</Pill>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    </div>
  )
}

function Tile({ icon: Icon, label, value, to, highlight = false }: { icon: LucideIcon; label: string; value: number; to: string; highlight?: boolean }) {
  return (
    <Link to={to} className={`frost-card glow-hover rounded-2xl p-4 ${highlight ? 'ring-2 ring-gold-400' : ''}`}>
      <Icon size={18} className={highlight ? 'text-gold-600' : 'text-brand-600'} />
      <p className="mt-3 font-numeric text-3xl font-light text-ink">{value}</p>
      <p className="text-xs text-smoke-300">{label}</p>
    </Link>
  )
}
