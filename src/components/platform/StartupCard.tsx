import { Link } from 'react-router-dom'
import { Bookmark, MapPin, Sparkles } from 'lucide-react'
import type { Startup } from '../../lib/types'
import type { MatchResult } from '../../lib/matching'
import { halalScore, topMaqasid } from '../../lib/matching'
import { maqasidByKey, SHARIAH_STATUS } from '../../lib/taxonomy'
import { Logo, Pill, Ring, SdgBadge, StartupCover } from './ui'

interface Props {
  startup: Startup
  match?: MatchResult
  saved?: boolean
  onToggleSave?: () => void
  /** When given, clicking the card opens a quick view instead of navigating. */
  onOpen?: () => void
}

export default function StartupCard({ startup: s, match, saved, onToggleSave, onOpen }: Props) {
  const status = SHARIAH_STATUS[s.shariah.status]
  const halal = halalScore(s)
  return (
    <article className="frost-card glow-hover group relative flex h-full flex-col overflow-hidden rounded-3xl">
      {onOpen ? (
        <button type="button" onClick={onOpen} className="absolute inset-0 z-10 cursor-pointer" aria-label={`Quick view of ${s.name}`} />
      ) : (
        <Link to={`/opportunities/${s.slug}`} className="absolute inset-0 z-10" aria-label={`View ${s.name}`} />
      )}
      <StartupCover sector={s.sector} name={s.name} className="h-32">
        <div className="absolute inset-x-4 top-4 flex items-start justify-between gap-2">
          <span className="rounded-full bg-white/20 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur">
            {s.sector}
          </span>
          {match && (
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold backdrop-blur ${
                match.eligible ? 'bg-white text-brand-800' : 'bg-white/30 text-white'
              }`}
            >
              <Sparkles size={11} /> {match.score}% match
            </span>
          )}
        </div>
      </StartupCover>

      {onToggleSave && (
        <button
          type="button"
          onClick={onToggleSave}
          aria-pressed={saved}
          aria-label={saved ? 'Remove from watchlist' : 'Save to watchlist'}
          className="absolute right-4 top-24 z-20 grid h-9 w-9 place-items-center rounded-full bg-white text-brand-700 shadow-md transition hover:scale-105"
        >
          <Bookmark size={16} className={saved ? 'fill-brand-700' : ''} />
        </button>
      )}

      <div className="relative flex flex-1 flex-col px-5 pb-5">
        <div className="-mt-6">
          <Logo name={s.name} sector={s.sector} size={48} />
        </div>
        <h3 className="mt-3 text-lg font-semibold leading-snug text-ink">{s.name}</h3>
        <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-smoke-300">{s.tagline}</p>

        <div className="mt-4 flex items-center gap-4">
          <Ring value={halal} size={58} stroke={6} color={halal >= 99 ? '#2d4785' : '#b8992f'} label={`${halal}`} sublabel="halal" />
          <div className="min-w-0 space-y-2">
            <Pill tone={status.tone}>{status.label}</Pill>
            <div className="flex flex-wrap gap-1">
              {topMaqasid(s).map((k) => (
                <span key={k} className="rounded-md bg-brand-50 px-1.5 py-0.5 text-[11px] text-brand-800">
                  {maqasidByKey[k].name}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {s.sdgs.map((g) => (
            <SdgBadge key={g} id={g} />
          ))}
        </div>

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-brand-900/8 pt-4 text-xs text-smoke-300">
          <span className="inline-flex items-center gap-1">
            <MapPin size={12} /> {s.city} · {s.stage}
          </span>
          <span className="font-medium text-brand-800">{s.fundingSought}</span>
        </div>
      </div>
    </article>
  )
}
