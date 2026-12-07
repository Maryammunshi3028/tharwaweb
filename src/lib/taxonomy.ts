import type {
  ExperienceLevel,
  HalalTolerance,
  Horizon,
  InterestStatus,
  ListingStatus,
  Madhhab,
  MaqasidKey,
  RiskLevel,
  ShariahStatus,
} from './types'

export const MAQASID: {
  key: MaqasidKey
  name: string
  arabic: string
  label: string
  short: string
  description: string
  sectors: string
}[] = [
  {
    key: 'din',
    name: 'Hifz al-Din',
    arabic: 'حفظ الدين',
    label: 'Protection of Faith',
    short: 'Faith',
    description:
      'Businesses whose activity, contracts and revenue stay within Islamic principles — the foundation every other objective builds on.',
    sectors: 'Islamic finance, waqf, halal supply chains',
  },
  {
    key: 'nafs',
    name: 'Hifz al-Nafs',
    arabic: 'حفظ النفس',
    label: 'Protection of Life',
    short: 'Life',
    description:
      'Ventures that preserve health, safety and human dignity — water security, clean energy, healthcare and safety technology.',
    sectors: 'Healthcare, water, clean energy, safety tech',
  },
  {
    key: 'aql',
    name: 'Hifz al-Aql',
    arabic: 'حفظ العقل',
    label: 'Protection of Intellect',
    short: 'Intellect',
    description:
      'Education, research and ethical innovation that grow knowledge — and avoid anything that exploits the mind.',
    sectors: 'EdTech, ethical AI, research, fintech infrastructure',
  },
  {
    key: 'nasl',
    name: 'Hifz al-Nasl',
    arabic: 'حفظ النسل',
    label: 'Protection of Family & Community',
    short: 'Family',
    description:
      'Enterprises that strengthen families and future generations — food security, housing, care services and community infrastructure.',
    sectors: 'Agritech, food systems, housing, care services',
  },
  {
    key: 'mal',
    name: 'Hifz al-Mal',
    arabic: 'حفظ المال',
    label: 'Protection of Wealth',
    short: 'Wealth',
    description:
      'Businesses with clear revenue models, asset-backed structures and prudent risk — wealth that grows ethically, without riba or gharar.',
    sectors: 'Trade, logistics, asset-backed SMEs, real estate',
  },
]

export const maqasidByKey = Object.fromEntries(MAQASID.map((m) => [m.key, m])) as Record<
  MaqasidKey,
  (typeof MAQASID)[number]
>

/** The 17 UN Sustainable Development Goals with their official colours. */
export const SDGS: { id: number; name: string; color: string }[] = [
  { id: 1, name: 'No Poverty', color: '#E5243B' },
  { id: 2, name: 'Zero Hunger', color: '#DDA63A' },
  { id: 3, name: 'Good Health & Well-being', color: '#4C9F38' },
  { id: 4, name: 'Quality Education', color: '#C5192D' },
  { id: 5, name: 'Gender Equality', color: '#FF3A21' },
  { id: 6, name: 'Clean Water & Sanitation', color: '#26BDE2' },
  { id: 7, name: 'Affordable & Clean Energy', color: '#FCC30B' },
  { id: 8, name: 'Decent Work & Economic Growth', color: '#A21942' },
  { id: 9, name: 'Industry, Innovation & Infrastructure', color: '#FD6925' },
  { id: 10, name: 'Reduced Inequalities', color: '#DD1367' },
  { id: 11, name: 'Sustainable Cities & Communities', color: '#FD9D24' },
  { id: 12, name: 'Responsible Consumption & Production', color: '#BF8B2E' },
  { id: 13, name: 'Climate Action', color: '#3F7E44' },
  { id: 14, name: 'Life Below Water', color: '#0A97D9' },
  { id: 15, name: 'Life on Land', color: '#56C02B' },
  { id: 16, name: 'Peace, Justice & Strong Institutions', color: '#00689D' },
  { id: 17, name: 'Partnerships for the Goals', color: '#19486A' },
]

export const sdgById = Object.fromEntries(SDGS.map((s) => [s.id, s])) as Record<
  number,
  (typeof SDGS)[number]
>

export const SECTORS = [
  'Agritech',
  'Healthcare',
  'Education',
  'Fintech',
  'Clean energy',
  'Water & environment',
  'Food & hospitality',
  'Logistics & trade',
  'Real estate & housing',
  'Retail & e-commerce',
  'Community & care',
  'Marine',
  'Technology',
]

export const STAGES = ['Idea', 'Pre-seed', 'Seed', 'Series A', 'Growth', 'Established SME']

export const CONTRACTS: { key: string; name: string; summary: string }[] = [
  {
    key: 'Musharakah',
    name: 'Musharakah',
    summary: 'Joint partnership — investor and founder both contribute capital and share profit and loss by agreed ratios.',
  },
  {
    key: 'Mudarabah',
    name: 'Mudarabah',
    summary: 'Investor provides capital, founder provides expertise. Profit is shared by ratio; financial loss falls on the capital provider.',
  },
  {
    key: 'Ijarah',
    name: 'Ijarah',
    summary: 'Asset leasing — the investor owns an asset and earns rent from the business that uses it.',
  },
  {
    key: 'Murabaha',
    name: 'Murabaha',
    summary: 'Cost-plus sale — goods are bought and resold to the business at a disclosed markup, paid over time.',
  },
  {
    key: 'Salam',
    name: 'Salam',
    summary: 'Forward purchase — full payment today for goods (often agricultural) delivered at a set future date.',
  },
  {
    key: 'Istisna',
    name: "Istisna'",
    summary: 'Manufacturing or construction contract — payment in stages for something built to specification.',
  },
  {
    key: 'Wakalah',
    name: 'Wakalah',
    summary: 'Agency — the business manages capital on the investor’s behalf for a fixed, disclosed fee.',
  },
]

export const MADHHABS: { key: Madhhab; name: string; note: string }[] = [
  { key: 'hanafi', name: 'Hanafi', note: 'Widely followed across South & Central Asia and Turkey.' },
  { key: 'shafii', name: "Shafi'i", note: 'Common in East Africa, Southeast Asia and parts of the Gulf.' },
  { key: 'maliki', name: 'Maliki', note: 'Predominant in North & West Africa.' },
  { key: 'hanbali', name: 'Hanbali', note: 'Predominant in Qatar and Saudi Arabia.' },
  { key: 'no_preference', name: 'No preference', note: 'Use the consensus view of our Shariah board.' },
]

export const HALAL_TOLERANCE: { key: HalalTolerance; name: string; description: string }[] = [
  {
    key: 'strict',
    name: 'Strictly 100% halal',
    description: 'Only businesses with fully halal revenue and a certified Shariah review. Nothing to purify.',
  },
  {
    key: 'standard',
    name: 'AAOIFI standard',
    description: 'Non-halal income under 5%, interest-bearing debt under 30% — with a purification amount shown.',
  },
  {
    key: 'flexible',
    name: 'Show me everything, flagged',
    description: 'See compliant and under-review businesses, each clearly labelled with its screening result.',
  },
]

export const RISK_LEVELS: { key: RiskLevel; name: string; description: string }[] = [
  { key: 'low', name: 'Low', description: 'Established revenue, asset-backed, predictable cash flow.' },
  { key: 'medium', name: 'Medium', description: 'Early revenue with a proven model, some market risk.' },
  { key: 'high', name: 'High', description: 'Early-stage, high-growth ventures — higher uncertainty.' },
]

export const HORIZONS: { key: Horizon; name: string; description: string }[] = [
  { key: 'short', name: 'Short term', description: 'Under 12 months' },
  { key: 'medium', name: 'Medium term', description: '1 – 3 years' },
  { key: 'long', name: 'Long term', description: '3 years +' },
]

export const EXPERIENCE: { key: ExperienceLevel; name: string; description: string; limit: number }[] = [
  { key: 'beginner', name: 'New to investing', description: 'We’ll keep it focused — up to 3 active interests at a time.', limit: 3 },
  { key: 'intermediate', name: 'Some experience', description: 'Up to 5 active interests per cycle.', limit: 5 },
  { key: 'experienced', name: 'Experienced investor', description: 'Up to 5 active interests per cycle, with full analytics.', limit: 5 },
]

export const TICKET_RANGES = [
  'Under QAR 10,000',
  'QAR 10,000 – 50,000',
  'QAR 50,000 – 250,000',
  'QAR 250,000 – 1M',
  'Over QAR 1M',
  'Just exploring for now',
]

export const SHARIAH_STATUS: Record<ShariahStatus, { label: string; tone: 'green' | 'gold' | 'blue' | 'red' }> = {
  certified: { label: 'Shariah certified', tone: 'green' },
  compliant_purify: { label: 'Compliant · purify', tone: 'gold' },
  under_review: { label: 'Under Shariah review', tone: 'blue' },
  non_compliant: { label: 'Not compliant', tone: 'red' },
}

export const LISTING_STATUS: Record<ListingStatus, { label: string; tone: 'green' | 'gold' | 'blue' | 'red' | 'grey' }> = {
  draft: { label: 'Draft', tone: 'grey' },
  pending: { label: 'Pending review', tone: 'gold' },
  published: { label: 'Live', tone: 'green' },
  changes_requested: { label: 'Changes requested', tone: 'blue' },
  rejected: { label: 'Not approved', tone: 'red' },
}

export const INTEREST_STEPS: { key: InterestStatus; label: string; description: string }[] = [
  { key: 'submitted', label: 'Interest sent', description: 'The startup has been notified and contact details exchanged.' },
  { key: 'contacted', label: 'Contacted', description: 'First contact made between you and the founders.' },
  { key: 'in_discussion', label: 'In discussion', description: 'Due diligence and terms are being discussed off-platform.' },
  { key: 'completed', label: 'Completed', description: 'Marked as completed by you — for your own tracking only.' },
]

export const MAX_RECOMMENDATIONS = 5
