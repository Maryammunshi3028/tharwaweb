import type { HalalTolerance, InvestorPreferences, MaqasidKey, Startup } from './types'
import { maqasidByKey, sdgById } from './taxonomy'

/** AAOIFI-style ceilings used by the screening engine. */
export const THRESHOLDS = {
  minHalalRevenue: 95,
  maxDebtRatio: 30,
  maxInterestAssets: 30,
}

export function passesTolerance(s: Startup, tolerance: HalalTolerance): boolean {
  const sh = s.shariah
  if (sh.status === 'non_compliant') return false
  if (tolerance === 'strict') return sh.status === 'certified' && sh.halalRevenuePct >= 100
  if (tolerance === 'standard')
    return (
      (sh.status === 'certified' || sh.status === 'compliant_purify') &&
      sh.halalRevenuePct >= THRESHOLDS.minHalalRevenue &&
      sh.debtRatioPct <= THRESHOLDS.maxDebtRatio &&
      sh.interestAssetsPct <= THRESHOLDS.maxInterestAssets
    )
  return true
}

/** Headline "halal score" shown on cards, 0–100. */
export function halalScore(s: Startup): number {
  const sh = s.shariah
  const revenue = sh.halalRevenuePct
  const debtPenalty = Math.max(0, sh.debtRatioPct - 10) * 0.15
  const interestPenalty = sh.interestAssetsPct * 0.1
  const reviewBonus = sh.status === 'certified' ? 0 : sh.status === 'under_review' ? -4 : -1
  return Math.max(0, Math.min(100, Math.round(revenue - debtPenalty - interestPenalty + reviewBonus)))
}

export function topMaqasid(s: Startup, n = 2): MaqasidKey[] {
  return (Object.entries(s.maqasid) as [MaqasidKey, number][])
    .sort((a, b) => b[1] - a[1])
    .slice(0, n)
    .map(([k]) => k)
}

export function sdgAlignment(s: Startup): number {
  // More goals, and a strong lead goal, raise the score — capped so a long list alone doesn't win.
  return Math.min(100, 40 + s.sdgs.length * 14)
}

const order = { low: 0, medium: 1, high: 2, short: 0, long: 2 } as const

function closeness(a: keyof typeof order, b: keyof typeof order) {
  const d = Math.abs(order[a] - order[b])
  return d === 0 ? 1 : d === 1 ? 0.5 : 0
}

export interface MatchResult {
  score: number
  eligible: boolean
  reasons: string[]
  cautions: string[]
}

export function matchStartup(s: Startup, p: InvestorPreferences): MatchResult {
  const reasons: string[] = []
  const cautions: string[] = []
  const eligible = passesTolerance(s, p.halalTolerance)

  const maqasidFit = p.maqasid.length
    ? p.maqasid.reduce((sum, k) => sum + s.maqasid[k], 0) / p.maqasid.length / 100
    : 0.6
  const strongMaqasid = p.maqasid.filter((k) => s.maqasid[k] >= 75)
  if (strongMaqasid.length)
    reasons.push(`Strong on ${strongMaqasid.map((k) => maqasidByKey[k].name).join(' & ')}`)

  const sdgOverlap = s.sdgs.filter((g) => p.sdgs.includes(g))
  const sdgFit = p.sdgs.length ? Math.min(1, sdgOverlap.length / Math.min(p.sdgs.length, 3)) : 0.6
  if (sdgOverlap.length)
    reasons.push(`Advances SDG ${sdgOverlap.map((g) => `${g} ${sdgById[g].name}`).join(', ')}`)

  const sectorFit = p.sectors.length ? (p.sectors.includes(s.sector) ? 1 : 0.2) : 0.6
  if (p.sectors.includes(s.sector)) reasons.push(`In a sector you follow: ${s.sector}`)

  const riskFit = closeness(s.risk, p.risk)
  const horizonFit = closeness(s.horizon, p.horizon)
  if (riskFit === 1) reasons.push(`Matches your ${p.risk} risk appetite`)
  else if (riskFit === 0) cautions.push(`Risk is ${s.risk}, you prefer ${p.risk}`)
  if (horizonFit === 0) cautions.push(`Timeline is ${s.horizon}-term, you prefer ${p.horizon}-term`)

  const contractOverlap = s.contracts.filter((c) => p.contracts.includes(c))
  const contractFit = p.contracts.length ? (contractOverlap.length ? 1 : 0.3) : 0.6
  if (contractOverlap.length) reasons.push(`Offers ${contractOverlap.join(' / ')}`)

  if (s.shariah.purificationPct > 0)
    cautions.push(`Purify ${s.shariah.purificationPct}% of any returns`)
  if (s.shariah.status === 'under_review') cautions.push('Shariah review still in progress')
  if (!eligible) cautions.push('Outside your halal tolerance setting')

  const raw =
    maqasidFit * 0.4 + sdgFit * 0.2 + sectorFit * 0.15 + riskFit * 0.1 + horizonFit * 0.1 + contractFit * 0.05
  const score = Math.round(Math.min(1, raw) * 100 * (eligible ? 1 : 0.6))

  return { score, eligible, reasons, cautions }
}

export function rankForInvestor(startups: Startup[], p: InvestorPreferences) {
  return startups
    .map((s) => ({ startup: s, match: matchStartup(s, p) }))
    .sort((a, b) => Number(b.match.eligible) - Number(a.match.eligible) || b.match.score - a.match.score)
}
