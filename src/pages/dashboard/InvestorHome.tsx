import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Bookmark, Check, Compass, Handshake, HandHeart, ShieldCheck, Sparkles } from 'lucide-react'
import { api } from '../../lib/api'
import { useAuth } from '../../context/AuthContext'
import { useDocumentTitle, usePublishedStartups, useSaved } from '../../lib/hooks'
import { halalScore, rankForInvestor } from '../../lib/matching'
import { EXPERIENCE, HALAL_TOLERANCE, INTEREST_STEPS, MAQASID, maqasidByKey, MADHHABS } from '../../lib/taxonomy'
import type { Interest, MaqasidKey } from '../../lib/types'
import { EmptyState, Logo, Pill, Ring, SdgBadge, SplitTitle, Spinner, StartupCover } from '../../components/platform/ui'

export default function InvestorHome() {
  useDocumentTitle('Dashboard')
  const { profile } = useAuth()
  const { startups } = usePublishedStartups()
  const { saved } = useSaved()
  const [interests, setInterests] = useState<Interest[] | null>(null)
  const prefs = profile!.preferences!

  useEffect(() => {
    api.listMyInterests(profile!.id).then(setInterests)
  }, [profile])

  const limit = EXPERIENCE.find((e) => e.key === prefs.experience)?.limit ?? 5
  const ranked = useMemo(() => (startups ? rankForInvestor(startups, prefs) : []), [startups, prefs])
  const eligible = ranked.filter((r) => r.match.eligible)
  const interestIds = new Set(interests?.map((i) => i.startupId))
  const recommendations = eligible.filter((r) => !interestIds.has(r.startup.id)).slice(0, limit)
  const top2 = recommendations.slice(0, 2)
  const rest = recommendations.slice(2)
  const active = (interests ?? []).filter((i) => i.status !== 'completed' && i.status !== 'closed')
  const byId = new Map(startups?.map((s) => [s.id, s]))

  // Combined Maqasid profile of the businesses you've engaged with.
  const engaged = (interests ?? []).map((i) => byId.get(i.startupId)).filter(Boolean)
  const mix = MAQASID.map((m) => ({
    key: m.key,
    value: engaged.length ? Math.round(engaged.reduce((s, x) => s + x!.maqasid[m.key], 0) / engaged.length) : 0,
  }))
  const sdgCoverage = [...new Set(engaged.flatMap((s) => s!.sdgs))].sort((a, b) => a - b)

  if (!startups || !interests)
    return (
      <div className="grid place-items-center py-32 text-brand-700">
        <Spinner className="h-6 w-6" />
      </div>
    )

  return (
    <div className="space-y-8">
      {/* Summary card — the "Total Portfolio Value" panel, reframed for Phase 1 */}
      <section className="frost-card overflow-hidden rounded-3xl">
        <div className="grid gap-6 p-6 lg:grid-cols-[1.3fr_1fr] lg:p-8">
          <div>
            <p className="text-sm text-smoke-300">Opportunities aligned with your values</p>
            <p className="mt-1 font-numeric text-5xl font-light text-brand-700">
              {eligible.length}
              <span className="ml-2 text-lg text-smoke-500">of {startups.length}</span>
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {prefs.maqasid.map((k: MaqasidKey) => (
                <Pill key={k} tone="blue">
                  {maqasidByKey[k].name}
                </Pill>
              ))}
              <Pill tone="gold">{HALAL_TOLERANCE.find((t) => t.key === prefs.halalTolerance)?.name}</Pill>
              <Pill tone="grey">{MADHHABS.find((m) => m.key === prefs.madhhab)?.name}</Pill>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <Stat icon={Handshake} label="Active interests" value={`${active.length}/${limit}`} />
            <Stat icon={Bookmark} label="Watchlist" value={String(saved.length)} />
            <Stat
              icon={ShieldCheck}
              label="Avg halal score"
              value={engaged.length ? String(Math.round(engaged.reduce((s, x) => s + halalScore(x!), 0) / engaged.length)) : '—'}
            />
          </div>
        </div>
        <div className="grid grid-cols-3 border-t border-brand-900/8 bg-white/40">
          {[
            { to: '/dashboard/explore', icon: Compass, label: 'Explore' },
            { to: '/dashboard/interests', icon: Handshake, label: 'My interests' },
            { to: '/dashboard/preferences', icon: Sparkles, label: 'Preferences' },
          ].map((a) => (
            <Link key={a.to} to={a.to} className="flex flex-col items-center gap-1.5 py-4 text-xs text-smoke-300 transition hover:bg-white/70 hover:text-brand-700">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-100 text-brand-700">
                <a.icon size={18} />
              </span>
              {a.label}
            </Link>
          ))}
        </div>
      </section>

      {/* Top two picks */}
      <section>
        <div className="flex items-end justify-between">
          <SplitTitle as="h2" light="Top picks" bold="for you" className="text-2xl text-ink" />
          <Link to="/dashboard/explore" className="text-sm font-medium text-brand-700 hover:underline">
            View all
          </Link>
        </div>
        {top2.length === 0 ? (
          <div className="mt-4">
            <EmptyState icon={Compass} title="No new matches right now">
              You’ve engaged with every opportunity that fits your profile, or your filters are very strict. Try widening your
              halal tolerance or Maqasid priorities in Preferences.
            </EmptyState>
          </div>
        ) : (
          <div className="mt-4 grid gap-5 md:grid-cols-2">
            {top2.map(({ startup: s, match }, i) => (
              <Link key={s.id} to={`/opportunities/${s.slug}`} className="frost-card glow-hover group overflow-hidden rounded-3xl">
                <StartupCover sector={s.sector} name={s.name} className="h-40 p-5">
                  <div className="relative flex h-full flex-col justify-between">
                    <span className="w-fit rounded-full bg-white/25 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur">
                      #{i + 1} match · {match.score}%
                    </span>
                    <div>
                      <p className="text-2xl font-light text-white">{s.name}</p>
                      <p className="line-clamp-1 text-sm text-white/80">{s.tagline}</p>
                    </div>
                  </div>
                </StartupCover>
                <div className="p-5">
                  <ul className="space-y-1.5 text-sm text-smoke-100">
                    {match.reasons.slice(0, 3).map((r) => (
                      <li key={r} className="flex gap-2">
                        <Check size={15} className="mt-0.5 shrink-0 text-emerald-600" /> {r}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-4 flex items-center justify-between border-t border-brand-900/8 pt-4 text-xs text-smoke-300">
                    <span>
                      Halal score <b className="text-ink">{halalScore(s)}</b> · {s.horizon}-term
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-brand-700">
                      View <ArrowRight size={13} className="transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        {/* More recommendations */}
        <section>
          <h2 className="text-lg font-medium text-ink">
            Recommended this cycle <span className="text-sm font-normal text-smoke-500">· up to {limit} for your experience level</span>
          </h2>
          <div className="mt-4 space-y-3">
            {rest.length === 0 && <p className="rounded-2xl bg-white/60 p-5 text-sm text-smoke-300">Your top picks cover this cycle’s recommendations.</p>}
            {rest.map(({ startup: s, match }) => (
              <Link key={s.id} to={`/opportunities/${s.slug}`} className="frost-card glow-hover flex items-center gap-4 rounded-2xl p-4">
                <Logo name={s.name} sector={s.sector} size={46} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-ink">{s.name}</p>
                  <p className="truncate text-xs text-smoke-300">
                    {s.sector} · {s.city} · {s.fundingSought}
                  </p>
                </div>
                <Ring value={match.score} size={48} stroke={5} label={`${match.score}`} />
              </Link>
            ))}
          </div>

          <h2 className="mt-8 text-lg font-medium text-ink">Interest tracker</h2>
          <div className="mt-4 space-y-3">
            {interests.length === 0 ? (
              <EmptyState icon={Handshake} title="No interests yet">
                When a business resonates, press <b>Express interest</b> on its page. We notify the founders and share contact
                details both ways.
              </EmptyState>
            ) : (
              interests.slice(0, 4).map((i) => {
                const s = byId.get(i.startupId)
                const idx = INTEREST_STEPS.findIndex((x) => x.key === i.status)
                return (
                  <Link key={i.id} to="/dashboard/interests" className="frost-card block rounded-2xl p-4">
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-semibold text-ink">{s?.name ?? 'Listing unavailable'}</p>
                      <span className="text-xs text-smoke-500">{new Date(i.createdAt).toLocaleDateString('en-GB')}</span>
                    </div>
                    <div className="mt-3 flex gap-1.5">
                      {INTEREST_STEPS.map((st, k) => (
                        <span key={st.key} className={`h-1.5 flex-1 rounded-full ${i.status === 'closed' ? 'bg-smoke-700' : k <= idx ? 'bg-brand-600' : 'bg-brand-900/10'}`} />
                      ))}
                    </div>
                    <p className="mt-2 text-xs text-smoke-300">{i.status === 'closed' ? 'Closed' : INTEREST_STEPS[idx]?.label}</p>
                  </Link>
                )
              })
            )}
          </div>
        </section>

        {/* Analytics */}
        <section className="space-y-5">
          <div className="frost-card rounded-3xl p-6">
            <SplitTitle as="h2" light="Maqasid" bold="Balance" className="text-lg text-ink" />
            <p className="mt-1 text-xs text-smoke-300">Across the businesses you’ve expressed interest in.</p>
            {engaged.length === 0 ? (
              <p className="mt-5 text-sm text-smoke-500">Express interest in an opportunity to see your balance.</p>
            ) : (
              <div className="mt-5 grid grid-cols-5 gap-2">
                {mix.map((m) => (
                  <div key={m.key} className="flex flex-col items-center gap-2">
                    <div className="relative h-28 w-full overflow-hidden rounded-xl bg-brand-900/6">
                      <div
                        className="absolute inset-x-0 bottom-0 rounded-xl"
                        style={{
                          height: `${m.value}%`,
                          background: prefs.maqasid.includes(m.key) ? 'linear-gradient(180deg,#9db2e6,#2d4785)' : 'linear-gradient(180deg,#e8d696,#b8992f)',
                        }}
                      />
                    </div>
                    <span className="text-center text-[10px] leading-tight text-smoke-300">{maqasidByKey[m.key].short}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="frost-card rounded-3xl p-6">
            <h2 className="text-lg font-medium text-ink">SDG coverage</h2>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {sdgCoverage.length ? sdgCoverage.map((g) => <SdgBadge key={g} id={g} size="md" />) : <p className="text-sm text-smoke-500">Nothing yet.</p>}
            </div>
            {prefs.sdgs.length > 0 && (
              <p className="mt-4 text-xs text-smoke-300">
                Your goals: {prefs.sdgs.map((g) => (sdgCoverage.includes(g) ? `✓ ${g}` : `${g}`)).join(' · ')}
              </p>
            )}
          </div>

          {prefs.zakatTracking && (
            <div className="rounded-3xl p-6 text-white" style={{ background: 'linear-gradient(135deg,#6e6225,#85772f 60%,#d2c48a)' }}>
              <HandHeart size={22} />
              <p className="mt-3 text-lg font-medium">Zakat tracking</p>
              <p className="mt-1 text-sm text-white/85">
                Once you mark an investment as completed, we’ll estimate its Zakat-eligible value here and point you to verified
                charities. We never collect donations.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

function Stat({ icon: Icon, label, value }: { icon: typeof Handshake; label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-white/70 p-4 text-center">
      <Icon size={18} className="mx-auto text-brand-600" />
      <p className="mt-2 font-numeric text-2xl font-light text-ink">{value}</p>
      <p className="mt-0.5 text-[11px] leading-tight text-smoke-300">{label}</p>
    </div>
  )
}
