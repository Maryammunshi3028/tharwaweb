export type Role = 'investor' | 'startup' | 'admin'

export type MaqasidKey = 'din' | 'nafs' | 'aql' | 'nasl' | 'mal'
export type RiskLevel = 'low' | 'medium' | 'high'
export type Horizon = 'short' | 'medium' | 'long'
export type HalalTolerance = 'strict' | 'standard' | 'flexible'
export type Madhhab = 'hanafi' | 'shafii' | 'maliki' | 'hanbali' | 'no_preference'
export type ExperienceLevel = 'beginner' | 'intermediate' | 'experienced'

export type ShariahStatus =
  | 'certified' // reviewed and certified by the Shariah board
  | 'compliant_purify' // compliant, small purifiable portion
  | 'under_review' // submitted, board has not ruled yet
  | 'non_compliant'

export type ListingStatus = 'draft' | 'pending' | 'published' | 'changes_requested' | 'rejected'

export type InterestStatus = 'submitted' | 'contacted' | 'in_discussion' | 'completed' | 'closed'

export interface ShariahScreening {
  status: ShariahStatus
  /** % of revenue from permissible (halal) activities. */
  halalRevenuePct: number
  /** Interest-bearing debt as % of total assets (AAOIFI ceiling: 30%). */
  debtRatioPct: number
  /** Interest-bearing cash & securities as % of total assets (ceiling: 30%). */
  interestAssetsPct: number
  /** Share of income an investor should donate to purify returns. */
  purificationPct: number
  reviewedBy?: string
  reviewedAt?: string
  notes?: string
}

export interface ImpactMetric {
  label: string
  value: string
}

export interface Founder {
  name: string
  role: string
}

export interface Startup {
  id: string
  slug: string
  ownerId: string | null
  status: ListingStatus
  name: string
  tagline: string
  description: string
  logoUrl?: string
  coverUrl?: string
  sector: string
  stage: string
  foundedYear: number
  city: string
  country: string
  teamSize: number
  website?: string
  /** Informational only — no funds move through TharwaQa. */
  fundingSought: string
  useOfFunds: string
  contracts: string[]
  maqasid: Record<MaqasidKey, number>
  sdgs: number[]
  risk: RiskLevel
  horizon: Horizon
  shariah: ShariahScreening
  whyInvest: { title: string; body: string }[]
  impacts: string[]
  risks: string[]
  impactMetrics: ImpactMetric[]
  founders: Founder[]
  featured?: boolean
  adminNote?: string
  createdAt: string
  updatedAt: string
}

/** Contact details are stored apart from the listing and revealed only after an EOI. */
export interface StartupContact {
  startupId: string
  contactName: string
  email: string
  phone?: string
}

export interface InvestorPreferences {
  madhhab: Madhhab
  maqasid: MaqasidKey[]
  sdgs: number[]
  halalTolerance: HalalTolerance
  sectors: string[]
  contracts: string[]
  risk: RiskLevel
  horizon: Horizon
  ticketRange: string
  experience: ExperienceLevel
  exclusions: string
  zakatTracking: boolean
  hajjIntention: boolean
}

export interface Profile {
  id: string
  role: Role
  fullName: string
  email: string
  phone?: string
  organisation?: string
  onboarded: boolean
  preferences?: InvestorPreferences
  consentedAt?: string
  createdAt: string
}

export interface InterestEvent {
  status: InterestStatus
  at: string
  note?: string
}

export interface Interest {
  id: string
  investorId: string
  startupId: string
  investorName: string
  investorEmail: string
  investorPhone?: string
  intendedRange: string
  message: string
  status: InterestStatus
  history: InterestEvent[]
  createdAt: string
}
