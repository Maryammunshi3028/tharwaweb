/*
 * One data API for the whole platform, with two interchangeable backends:
 *
 *  - Supabase (when VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY are set) — real
 *    accounts, Postgres tables and row-level security (supabase/platform_schema.sql).
 *  - Demo mode (no keys) — everything lives in this browser's localStorage,
 *    seeded with fictional listings, so every screen can be tried end to end.
 *
 * Pages only ever import `api` from here, so switching backends needs no UI changes.
 */
import { supabase, supabaseConfigured } from './supabase'
import { demoContacts, demoStartups } from './demoData'
import type {
  Interest,
  InterestStatus,
  Profile,
  Role,
  Startup,
  StartupContact,
} from './types'

export interface SignUpInput {
  email: string
  password: string
  fullName: string
  role: Exclude<Role, 'admin'>
  phone?: string
  organisation?: string
}

export interface Session {
  userId: string
  email: string
}

export interface NewInterest {
  startupId: string
  intendedRange: string
  message: string
}

interface Backend {
  mode: 'supabase' | 'demo'
  getSession(): Promise<Session | null>
  onAuthChange(cb: (s: Session | null) => void): () => void
  signUp(input: SignUpInput): Promise<{ needsEmailConfirm: boolean }>
  signIn(email: string, password: string): Promise<void>
  signOut(): Promise<void>
  /** Emails a link to /reset-password. Resolves even if the email has no account, so accounts can't be guessed. */
  requestPasswordReset(email: string): Promise<void>
  /** Sets a new password for the signed-in user (after following the reset link). */
  updatePassword(password: string): Promise<void>
  getProfile(userId: string): Promise<Profile | null>
  updateProfile(userId: string, patch: Partial<Profile>): Promise<Profile>
  listPublished(): Promise<Startup[]>
  getStartupBySlug(slug: string): Promise<Startup | null>
  getMyStartup(ownerId: string): Promise<{ startup: Startup; contact: StartupContact | null } | null>
  saveMyStartup(
    ownerId: string,
    startup: Startup,
    contact: Omit<StartupContact, 'startupId'>,
    submit: boolean,
  ): Promise<Startup>
  getContact(startupId: string): Promise<StartupContact | null>
  createInterest(investor: Profile, input: NewInterest): Promise<Interest>
  listMyInterests(investorId: string): Promise<Interest[]>
  listInterestsForStartup(startupId: string): Promise<Interest[]>
  updateInterestStatus(id: string, status: InterestStatus, note?: string): Promise<Interest>
  listSaved(userId: string): Promise<string[]>
  toggleSaved(userId: string, startupId: string): Promise<string[]>
  // Admin (TharwaQa team). In Supabase, row-level security limits these to role = 'admin'.
  adminListStartups(): Promise<Startup[]>
  adminGetStartup(id: string): Promise<{ startup: Startup; contact: StartupContact | null } | null>
  /** Creates the listing when startup.id is 'new'; otherwise updates it, including admin-only fields. */
  adminSaveStartup(startup: Startup, contact: Omit<StartupContact, 'startupId'> | null): Promise<Startup>
  adminDeleteStartup(id: string): Promise<void>
  adminListProfiles(): Promise<Profile[]>
  adminListInterests(): Promise<Interest[]>
}

export function slugify(name: string) {
  return (
    name
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[^\w\s-]/g, '')
      .trim()
      .replace(/[\s_]+/g, '-')
      .replace(/-+/g, '-')
      .slice(0, 60) || 'startup'
  )
}

const nowIso = () => new Date().toISOString()

/* ------------------------------------------------------------------ */
/* Demo backend (localStorage)                                         */
/* ------------------------------------------------------------------ */

interface DemoUser {
  id: string
  email: string
  pwHash: string
}

interface DemoDb {
  version: number
  users: DemoUser[]
  profiles: Profile[]
  startups: Startup[]
  contacts: StartupContact[]
  interests: Interest[]
  saved: Record<string, string[]>
  sessionUserId: string | null
}

const DEMO_KEY = 'tharwaqa_demo_db'
const DEMO_VERSION = 2

export const DEMO_ACCOUNTS = {
  investor: { email: 'investor@demo.tharwa.qa', password: 'demo-investor' },
  startup: { email: 'founder@demo.tharwa.qa', password: 'demo-founder' },
  admin: { email: 'admin@demo.tharwa.qa', password: 'demo-admin' },
}

async function hash(text: string) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`tharwaqa:${text}`))
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

function uid() {
  return crypto.randomUUID()
}

async function seedDemo(): Promise<DemoDb> {
  const investorId = uid()
  const founderId = uid()
  const created = nowIso()
  const founderStartup: Startup = {
    ...demoStartups[0],
    id: uid(),
    slug: 'baraka-bites',
    website: undefined,
    ownerId: founderId,
    status: 'pending',
    name: 'Baraka Bites',
    tagline: 'Healthy, halal-certified school lunches made fresh in Doha.',
    description:
      'Baraka Bites prepares balanced, halal-certified lunches for private schools in Doha, sourcing produce from local farms wherever possible.',
    sector: 'Food & hospitality',
    stage: 'Pre-seed',
    foundedYear: 2025,
    teamSize: 6,
    fundingSought: 'QAR 300k – 500k',
    useOfFunds: 'A central kitchen fit-out and two delivery vans.',
    contracts: ['Musharakah', 'Murabaha'],
    maqasid: { din: 70, nafs: 82, aql: 55, nasl: 85, mal: 50 },
    sdgs: [2, 3, 4],
    shariah: { status: 'under_review', halalRevenuePct: 100, debtRatioPct: 0, interestAssetsPct: 0, purificationPct: 0 },
    featured: false,
    founders: [{ name: 'Demo Founder', role: 'Founder' }],
    impactMetrics: [
      { label: 'Meals / day', value: '650' },
      { label: 'Schools', value: '4' },
      { label: 'Local suppliers', value: '9' },
    ],
    createdAt: created,
    updatedAt: created,
  }
  return {
    version: DEMO_VERSION,
    users: [
      { id: investorId, email: DEMO_ACCOUNTS.investor.email, pwHash: await hash(DEMO_ACCOUNTS.investor.password) },
      { id: founderId, email: DEMO_ACCOUNTS.startup.email, pwHash: await hash(DEMO_ACCOUNTS.startup.password) },
    ],
    profiles: [
      {
        id: investorId,
        role: 'investor',
        fullName: 'Demo Investor',
        email: DEMO_ACCOUNTS.investor.email,
        onboarded: true,
        consentedAt: created,
        createdAt: created,
        preferences: {
          madhhab: 'hanbali',
          maqasid: ['nasl', 'nafs'],
          sdgs: [2, 3, 4],
          halalTolerance: 'standard',
          sectors: ['Agritech', 'Healthcare', 'Community & care'],
          contracts: ['Musharakah'],
          risk: 'medium',
          horizon: 'medium',
          ticketRange: 'QAR 10,000 – 50,000',
          experience: 'beginner',
          exclusions: '',
          zakatTracking: true,
          hajjIntention: false,
        },
      },
      {
        id: founderId,
        role: 'startup',
        fullName: 'Demo Founder',
        email: DEMO_ACCOUNTS.startup.email,
        organisation: 'Baraka Bites',
        onboarded: true,
        consentedAt: created,
        createdAt: created,
      },
    ],
    startups: [...demoStartups, founderStartup],
    contacts: [
      ...demoContacts,
      { startupId: founderStartup.id, contactName: 'Demo Founder', email: DEMO_ACCOUNTS.startup.email },
    ],
    interests: [],
    saved: {},
    sessionUserId: null,
  }
}

let demoCache: DemoDb | null = null

async function loadDemo(): Promise<DemoDb> {
  if (demoCache) return demoCache
  const raw = localStorage.getItem(DEMO_KEY)
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as DemoDb
      if (parsed.version === DEMO_VERSION) {
        demoCache = parsed
        await ensureDemoAdmin(parsed)
        return parsed
      }
    } catch {
      /* fall through to reseed */
    }
  }
  demoCache = await seedDemo()
  await ensureDemoAdmin(demoCache)
  persistDemo()
  return demoCache
}

/** Adds the demo admin account to existing demo data without wiping it. */
async function ensureDemoAdmin(db: DemoDb) {
  if (db.users.some((u) => u.email === DEMO_ACCOUNTS.admin.email)) return
  const id = uid()
  db.users.push({ id, email: DEMO_ACCOUNTS.admin.email, pwHash: await hash(DEMO_ACCOUNTS.admin.password) })
  db.profiles.push({
    id,
    role: 'admin',
    fullName: 'TharwaQa Admin',
    email: DEMO_ACCOUNTS.admin.email,
    onboarded: true,
    consentedAt: nowIso(),
    createdAt: nowIso(),
  })
  persistDemo()
}

function requireDemoAdmin(db: DemoDb) {
  const me = db.profiles.find((p) => p.id === db.sessionUserId)
  if (me?.role !== 'admin') throw new Error('Only TharwaQa admins can do this.')
}

function persistDemo() {
  if (demoCache) localStorage.setItem(DEMO_KEY, JSON.stringify(demoCache))
}

export function resetDemoData() {
  localStorage.removeItem(DEMO_KEY)
  demoCache = null
}

const demoListeners = new Set<(s: Session | null) => void>()

function demoSession(db: DemoDb): Session | null {
  const user = db.users.find((u) => u.id === db.sessionUserId)
  return user ? { userId: user.id, email: user.email } : null
}

function emitDemo(db: DemoDb) {
  const s = demoSession(db)
  demoListeners.forEach((cb) => cb(s))
}

const delay = (ms = 220) => new Promise((r) => setTimeout(r, ms))

const demoBackend: Backend = {
  mode: 'demo',
  async getSession() {
    return demoSession(await loadDemo())
  },
  onAuthChange(cb) {
    demoListeners.add(cb)
    return () => demoListeners.delete(cb)
  },
  async signUp(input) {
    await delay()
    const db = await loadDemo()
    const email = input.email.trim().toLowerCase()
    if (db.users.some((u) => u.email === email)) throw new Error('An account with this email already exists. Try signing in.')
    const id = uid()
    db.users.push({ id, email, pwHash: await hash(input.password) })
    db.profiles.push({
      id,
      role: input.role,
      fullName: input.fullName.trim(),
      email,
      phone: input.phone,
      organisation: input.organisation,
      onboarded: false,
      consentedAt: nowIso(),
      createdAt: nowIso(),
    })
    db.sessionUserId = id
    persistDemo()
    emitDemo(db)
    return { needsEmailConfirm: false }
  },
  async signIn(email, password) {
    await delay()
    const db = await loadDemo()
    const user = db.users.find((u) => u.email === email.trim().toLowerCase())
    if (!user || user.pwHash !== (await hash(password))) throw new Error('That email and password don’t match an account.')
    db.sessionUserId = user.id
    persistDemo()
    emitDemo(db)
  },
  async signOut() {
    const db = await loadDemo()
    db.sessionUserId = null
    persistDemo()
    emitDemo(db)
  },
  async requestPasswordReset() {
    // Demo mode has no email; the reset page explains this instead.
    await delay()
  },
  async updatePassword(password) {
    const db = await loadDemo()
    const user = db.users.find((u) => u.id === db.sessionUserId)
    if (!user) throw new Error('Your reset link has expired. Request a new one.')
    user.pwHash = await hash(password)
    persistDemo()
  },
  async getProfile(userId) {
    const db = await loadDemo()
    return db.profiles.find((p) => p.id === userId) ?? null
  },
  async updateProfile(userId, patch) {
    await delay(150)
    const db = await loadDemo()
    const i = db.profiles.findIndex((p) => p.id === userId)
    if (i < 0) throw new Error('Profile not found')
    db.profiles[i] = { ...db.profiles[i], ...patch, id: userId, role: db.profiles[i].role }
    persistDemo()
    return db.profiles[i]
  },
  async listPublished() {
    const db = await loadDemo()
    return db.startups.filter((s) => s.status === 'published')
  },
  async getStartupBySlug(slug) {
    const db = await loadDemo()
    const s = db.startups.find((x) => x.slug === slug)
    if (!s) return null
    const me = db.profiles.find((p) => p.id === db.sessionUserId)
    if (s.status === 'published' || s.ownerId === db.sessionUserId || me?.role === 'admin') return s
    return null
  },
  async getMyStartup(ownerId) {
    const db = await loadDemo()
    const startup = db.startups.find((s) => s.ownerId === ownerId)
    if (!startup) return null
    return { startup, contact: db.contacts.find((c) => c.startupId === startup.id) ?? null }
  },
  async saveMyStartup(ownerId, draft, contact, submit) {
    await delay()
    const db = await loadDemo()
    const existing = db.startups.find((s) => s.ownerId === ownerId)
    let slug = existing?.slug ?? slugify(draft.name)
    while (!existing && db.startups.some((s) => s.slug === slug)) slug = `${slug}-${Math.floor(Math.random() * 900 + 100)}`
    const status = submit ? 'pending' : existing?.status === 'published' ? 'published' : (existing?.status ?? 'draft')
    const saved: Startup = {
      ...draft,
      id: existing?.id ?? uid(),
      slug,
      ownerId,
      status,
      // Shariah verdict, featuring and admin notes are set by the TharwaQa team only.
      shariah: { ...draft.shariah, status: existing?.shariah.status ?? 'under_review', reviewedBy: existing?.shariah.reviewedBy, reviewedAt: existing?.shariah.reviewedAt },
      featured: existing?.featured ?? false,
      adminNote: existing?.adminNote,
      createdAt: existing?.createdAt ?? nowIso(),
      updatedAt: nowIso(),
    }
    if (existing) db.startups[db.startups.indexOf(existing)] = saved
    else db.startups.push(saved)
    db.contacts = db.contacts.filter((c) => c.startupId !== saved.id)
    db.contacts.push({ ...contact, startupId: saved.id })
    persistDemo()
    return saved
  },
  async getContact(startupId) {
    const db = await loadDemo()
    const me = db.sessionUserId
    const startup = db.startups.find((s) => s.id === startupId)
    const allowed =
      !!me && (startup?.ownerId === me || db.interests.some((i) => i.startupId === startupId && i.investorId === me))
    return allowed ? (db.contacts.find((c) => c.startupId === startupId) ?? null) : null
  },
  async createInterest(investor, input) {
    await delay()
    const db = await loadDemo()
    if (db.interests.some((i) => i.investorId === investor.id && i.startupId === input.startupId))
      throw new Error('You have already expressed interest in this startup.')
    const created = nowIso()
    const interest: Interest = {
      id: uid(),
      investorId: investor.id,
      startupId: input.startupId,
      investorName: investor.fullName,
      investorEmail: investor.email,
      investorPhone: investor.phone,
      intendedRange: input.intendedRange,
      message: input.message,
      status: 'submitted',
      history: [{ status: 'submitted', at: created }],
      createdAt: created,
    }
    db.interests.push(interest)
    persistDemo()
    return interest
  },
  async listMyInterests(investorId) {
    const db = await loadDemo()
    return db.interests.filter((i) => i.investorId === investorId)
  },
  async listInterestsForStartup(startupId) {
    const db = await loadDemo()
    return db.interests.filter((i) => i.startupId === startupId)
  },
  async updateInterestStatus(id, status, note) {
    await delay(150)
    const db = await loadDemo()
    const i = db.interests.find((x) => x.id === id)
    if (!i) throw new Error('Interest not found')
    i.status = status
    i.history = [...i.history, { status, at: nowIso(), note }]
    persistDemo()
    return i
  },
  async listSaved(userId) {
    const db = await loadDemo()
    return db.saved[userId] ?? []
  },
  async toggleSaved(userId, startupId) {
    const db = await loadDemo()
    const cur = db.saved[userId] ?? []
    db.saved[userId] = cur.includes(startupId) ? cur.filter((x) => x !== startupId) : [...cur, startupId]
    persistDemo()
    return db.saved[userId]
  },
  async adminListStartups() {
    const db = await loadDemo()
    requireDemoAdmin(db)
    return [...db.startups].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  },
  async adminGetStartup(id) {
    const db = await loadDemo()
    requireDemoAdmin(db)
    const startup = db.startups.find((s) => s.id === id)
    return startup ? { startup, contact: db.contacts.find((c) => c.startupId === id) ?? null } : null
  },
  async adminSaveStartup(draft, contact) {
    await delay()
    const db = await loadDemo()
    requireDemoAdmin(db)
    const existing = draft.id === 'new' ? undefined : db.startups.find((s) => s.id === draft.id)
    let slug = existing?.slug ?? slugify(draft.name)
    while (!existing && db.startups.some((s) => s.slug === slug)) slug = `${slug}-${Math.floor(Math.random() * 900 + 100)}`
    const saved: Startup = {
      ...draft,
      id: existing?.id ?? uid(),
      slug,
      ownerId: existing?.ownerId ?? null,
      createdAt: existing?.createdAt ?? nowIso(),
      updatedAt: nowIso(),
    }
    if (existing) db.startups[db.startups.indexOf(existing)] = saved
    else db.startups.push(saved)
    if (contact && contact.email.trim()) {
      db.contacts = db.contacts.filter((c) => c.startupId !== saved.id)
      db.contacts.push({ ...contact, startupId: saved.id })
    }
    persistDemo()
    return saved
  },
  async adminDeleteStartup(id) {
    const db = await loadDemo()
    requireDemoAdmin(db)
    db.startups = db.startups.filter((s) => s.id !== id)
    db.contacts = db.contacts.filter((c) => c.startupId !== id)
    db.interests = db.interests.filter((i) => i.startupId !== id)
    persistDemo()
  },
  async adminListProfiles() {
    const db = await loadDemo()
    requireDemoAdmin(db)
    return [...db.profiles].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  },
  async adminListInterests() {
    const db = await loadDemo()
    requireDemoAdmin(db)
    return [...db.interests].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  },
}

/* ------------------------------------------------------------------ */
/* Supabase backend                                                    */
/* ------------------------------------------------------------------ */

/* eslint-disable @typescript-eslint/no-explicit-any */
type Row = Record<string, any>

function toProfile(r: Row): Profile {
  return {
    id: r.id,
    role: r.role,
    fullName: r.full_name ?? '',
    email: r.email ?? '',
    phone: r.phone ?? undefined,
    organisation: r.organisation ?? undefined,
    onboarded: !!r.onboarded,
    preferences: r.preferences ?? undefined,
    consentedAt: r.consented_at ?? undefined,
    createdAt: r.created_at,
  }
}

function fromProfile(p: Partial<Profile>): Row {
  const r: Row = {}
  if (p.fullName !== undefined) r.full_name = p.fullName
  if (p.phone !== undefined) r.phone = p.phone
  if (p.organisation !== undefined) r.organisation = p.organisation
  if (p.onboarded !== undefined) r.onboarded = p.onboarded
  if (p.preferences !== undefined) r.preferences = p.preferences
  if (p.consentedAt !== undefined) r.consented_at = p.consentedAt
  return r
}

function toStartup(r: Row): Startup {
  return {
    id: r.id,
    slug: r.slug,
    ownerId: r.owner_id,
    status: r.status,
    name: r.name,
    tagline: r.tagline ?? '',
    description: r.description ?? '',
    logoUrl: r.logo_url ?? undefined,
    coverUrl: r.cover_url ?? undefined,
    sector: r.sector ?? '',
    stage: r.stage ?? '',
    foundedYear: r.founded_year ?? new Date().getFullYear(),
    city: r.city ?? '',
    country: r.country ?? 'Qatar',
    teamSize: r.team_size ?? 1,
    website: r.website ?? undefined,
    fundingSought: r.funding_sought ?? '',
    useOfFunds: r.use_of_funds ?? '',
    contracts: r.contracts ?? [],
    maqasid: r.maqasid ?? { din: 0, nafs: 0, aql: 0, nasl: 0, mal: 0 },
    sdgs: r.sdgs ?? [],
    risk: r.risk ?? 'medium',
    horizon: r.horizon ?? 'medium',
    shariah: r.shariah ?? { status: 'under_review', halalRevenuePct: 0, debtRatioPct: 0, interestAssetsPct: 0, purificationPct: 0 },
    whyInvest: r.why_invest ?? [],
    impacts: r.impacts ?? [],
    risks: r.risks ?? [],
    impactMetrics: r.impact_metrics ?? [],
    founders: r.founders ?? [],
    featured: !!r.featured,
    adminNote: r.admin_note ?? undefined,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  }
}

function fromStartup(s: Startup): Row {
  return {
    name: s.name,
    tagline: s.tagline,
    description: s.description,
    logo_url: s.logoUrl ?? null,
    cover_url: s.coverUrl ?? null,
    sector: s.sector,
    stage: s.stage,
    founded_year: s.foundedYear,
    city: s.city,
    country: s.country,
    team_size: s.teamSize,
    website: s.website ?? null,
    funding_sought: s.fundingSought,
    use_of_funds: s.useOfFunds,
    contracts: s.contracts,
    maqasid: s.maqasid,
    sdgs: s.sdgs,
    risk: s.risk,
    horizon: s.horizon,
    shariah: s.shariah,
    why_invest: s.whyInvest,
    impacts: s.impacts,
    risks: s.risks,
    impact_metrics: s.impactMetrics,
    founders: s.founders,
  }
}

function toInterest(r: Row): Interest {
  return {
    id: r.id,
    investorId: r.investor_id,
    startupId: r.startup_id,
    investorName: r.investor_name,
    investorEmail: r.investor_email,
    investorPhone: r.investor_phone ?? undefined,
    intendedRange: r.intended_range ?? '',
    message: r.message ?? '',
    status: r.status,
    history: r.history ?? [],
    createdAt: r.created_at,
  }
}

function check<T>(res: { data: T; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message)
  return res.data
}

/** For .single() queries: an error or a missing row both throw. */
function one<T>(res: { data: T; error: { message: string } | null }): NonNullable<T> {
  const data = check(res)
  if (data == null) throw new Error('Record not found')
  return data as NonNullable<T>
}

const supabaseBackend: Backend = {
  mode: 'supabase',
  async getSession() {
    const { data } = await supabase.auth.getSession()
    const u = data.session?.user
    return u ? { userId: u.id, email: u.email ?? '' } : null
  },
  onAuthChange(cb) {
    const { data } = supabase.auth.onAuthStateChange((_e, session) => {
      const u = session?.user
      cb(u ? { userId: u.id, email: u.email ?? '' } : null)
    })
    return () => data.subscription.unsubscribe()
  },
  async signUp(input) {
    const { data, error } = await supabase.auth.signUp({
      email: input.email.trim(),
      password: input.password,
      options: {
        emailRedirectTo: `${window.location.origin}/login`,
        data: {
          full_name: input.fullName.trim(),
          role: input.role,
          phone: input.phone ?? null,
          organisation: input.organisation ?? null,
        },
      },
    })
    if (error) throw new Error(error.message)
    return { needsEmailConfirm: !data.session }
  },
  async signIn(email, password) {
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
    if (error) throw new Error(error.message === 'Invalid login credentials' ? 'That email and password don’t match an account.' : error.message)
  },
  async signOut() {
    await supabase.auth.signOut()
  },
  async requestPasswordReset(email) {
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/reset-password`,
    })
    // Only surface rate limits and similar; never reveal whether the email has an account.
    if (error && /rate|too many/i.test(error.message)) throw new Error('Too many reset emails were requested. Wait a few minutes, then try again.')
  },
  async updatePassword(password) {
    const { error } = await supabase.auth.updateUser({ password })
    if (error)
      throw new Error(
        /session|expired|jwt/i.test(error.message)
          ? 'Your reset link has expired. Request a new one.'
          : /different from the old/i.test(error.message)
            ? 'Choose a password different from your old one.'
            : error.message,
      )
  },
  async getProfile(userId) {
    const row = check(await supabase.from('profiles').select('*').eq('id', userId).maybeSingle())
    return row ? toProfile(row) : null
  },
  async updateProfile(userId, patch) {
    const row = check(await supabase.from('profiles').update(fromProfile(patch)).eq('id', userId).select('*').single())
    return toProfile(row)
  },
  async listPublished() {
    const rows = check(await supabase.from('startups').select('*').eq('status', 'published').order('featured', { ascending: false }))
    return (rows ?? []).map(toStartup)
  },
  async getStartupBySlug(slug) {
    const row = check(await supabase.from('startups').select('*').eq('slug', slug).maybeSingle())
    return row ? toStartup(row) : null
  },
  async getMyStartup(ownerId) {
    const row = check(await supabase.from('startups').select('*').eq('owner_id', ownerId).maybeSingle())
    if (!row) return null
    const contact = check(await supabase.from('startup_contacts').select('*').eq('startup_id', row.id).maybeSingle())
    return {
      startup: toStartup(row),
      contact: contact ? { startupId: row.id, contactName: contact.contact_name, email: contact.email, phone: contact.phone ?? undefined } : null,
    }
  },
  async saveMyStartup(ownerId, draft, contact, submit) {
    const existing = check(await supabase.from('startups').select('id, slug, status').eq('owner_id', ownerId).maybeSingle())
    const payload: Row = { ...fromStartup(draft), owner_id: ownerId }
    if (submit) payload.status = 'pending'
    let row: Row
    if (existing) {
      row = one(await supabase.from('startups').update(payload).eq('id', existing.id).select('*').single())
    } else {
      let slug = slugify(draft.name)
      const taken = check(await supabase.from('startups').select('id').eq('slug', slug).maybeSingle())
      if (taken) slug = `${slug}-${Math.floor(Math.random() * 900 + 100)}`
      row = one(await supabase.from('startups').insert({ ...payload, slug, status: submit ? 'pending' : 'draft' }).select('*').single())
    }
    check(
      await supabase.from('startup_contacts').upsert({
        startup_id: row.id,
        contact_name: contact.contactName,
        email: contact.email,
        phone: contact.phone ?? null,
      }),
    )
    return toStartup(row)
  },
  async getContact(startupId) {
    const row = check(await supabase.from('startup_contacts').select('*').eq('startup_id', startupId).maybeSingle())
    return row ? { startupId, contactName: row.contact_name, email: row.email, phone: row.phone ?? undefined } : null
  },
  async createInterest(investor, input) {
    const created = nowIso()
    const res = await supabase
      .from('interests')
      .insert({
        investor_id: investor.id,
        startup_id: input.startupId,
        investor_name: investor.fullName,
        investor_email: investor.email,
        investor_phone: investor.phone ?? null,
        intended_range: input.intendedRange,
        message: input.message,
        status: 'submitted',
        history: [{ status: 'submitted', at: created }],
      })
      .select('*')
      .single()
    if (res.error?.code === '23505') throw new Error('You have already expressed interest in this startup.')
    return toInterest(check(res))
  },
  async listMyInterests(investorId) {
    const rows = check(await supabase.from('interests').select('*').eq('investor_id', investorId).order('created_at', { ascending: false }))
    return (rows ?? []).map(toInterest)
  },
  async listInterestsForStartup(startupId) {
    const rows = check(await supabase.from('interests').select('*').eq('startup_id', startupId).order('created_at', { ascending: false }))
    return (rows ?? []).map(toInterest)
  },
  async updateInterestStatus(id, status, note) {
    const cur = one(await supabase.from('interests').select('history').eq('id', id).single())
    const history = [...(cur.history ?? []), { status, at: nowIso(), note }]
    const row = check(await supabase.from('interests').update({ status, history }).eq('id', id).select('*').single())
    return toInterest(row)
  },
  async listSaved(userId) {
    const rows = check(await supabase.from('saved_startups').select('startup_id').eq('user_id', userId))
    return (rows ?? []).map((r: Row) => r.startup_id as string)
  },
  async toggleSaved(userId, startupId) {
    const cur = await this.listSaved(userId)
    if (cur.includes(startupId)) {
      check(await supabase.from('saved_startups').delete().eq('user_id', userId).eq('startup_id', startupId))
      return cur.filter((x) => x !== startupId)
    }
    check(await supabase.from('saved_startups').insert({ user_id: userId, startup_id: startupId }))
    return [...cur, startupId]
  },
  async adminListStartups() {
    const rows = check(await supabase.from('startups').select('*').order('updated_at', { ascending: false }))
    return (rows ?? []).map(toStartup)
  },
  async adminGetStartup(id) {
    const row = check(await supabase.from('startups').select('*').eq('id', id).maybeSingle())
    if (!row) return null
    const c = check(await supabase.from('startup_contacts').select('*').eq('startup_id', id).maybeSingle())
    return {
      startup: toStartup(row),
      contact: c ? { startupId: id, contactName: c.contact_name, email: c.email, phone: c.phone ?? undefined } : null,
    }
  },
  async adminSaveStartup(draft, contact) {
    const payload: Row = { ...fromStartup(draft), status: draft.status, featured: !!draft.featured, admin_note: draft.adminNote ?? null }
    let row: Row
    if (draft.id === 'new') {
      let slug = slugify(draft.name)
      const taken = check(await supabase.from('startups').select('id').eq('slug', slug).maybeSingle())
      if (taken) slug = `${slug}-${Math.floor(Math.random() * 900 + 100)}`
      row = one(await supabase.from('startups').insert({ ...payload, slug }).select('*').single())
    } else {
      row = one(await supabase.from('startups').update(payload).eq('id', draft.id).select('*').single())
    }
    if (contact && contact.email.trim()) {
      check(
        await supabase.from('startup_contacts').upsert({
          startup_id: row.id,
          contact_name: contact.contactName,
          email: contact.email,
          phone: contact.phone ?? null,
        }),
      )
    }
    return toStartup(row)
  },
  async adminDeleteStartup(id) {
    check(await supabase.from('startups').delete().eq('id', id))
  },
  async adminListProfiles() {
    const rows = check(await supabase.from('profiles').select('*').order('created_at', { ascending: false }))
    return (rows ?? []).map(toProfile)
  },
  async adminListInterests() {
    const rows = check(await supabase.from('interests').select('*').order('created_at', { ascending: false }))
    return (rows ?? []).map(toInterest)
  },
}

export const api: Backend = supabaseConfigured ? supabaseBackend : demoBackend
export const isDemoMode = api.mode === 'demo'
