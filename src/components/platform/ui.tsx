import type { ReactNode } from 'react'
import { motion } from 'motion/react'
import {
  Anchor,
  Building2,
  Cpu,
  Droplets,
  GraduationCap,
  HeartHandshake,
  HeartPulse,
  Home,
  Landmark,

  ShoppingBag,
  Sprout,
  Sun,
  Truck,
  UtensilsCrossed,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { MAQASID, sdgById } from '../../lib/taxonomy'
import type { MaqasidKey } from '../../lib/types'

export const sectorIcon: Record<string, LucideIcon> = {
  Agritech: Sprout,
  Healthcare: HeartPulse,
  Education: GraduationCap,
  Fintech: Landmark,
  'Clean energy': Sun,
  'Water & environment': Droplets,
  'Food & hospitality': UtensilsCrossed,
  'Logistics & trade': Truck,
  'Real estate & housing': Home,
  'Retail & e-commerce': ShoppingBag,
  'Community & care': HeartHandshake,
  Marine: Anchor,
  Technology: Cpu,
}

export function iconForSector(sector: string): LucideIcon {
  return sectorIcon[sector] ?? Building2
}

/** Cover art per sector — soft photographic-feeling gradients, no stock images needed. */
const coverPalettes: Record<string, [string, string, string]> = {
  Agritech: ['#1f3a2c', '#3f6b4a', '#c9d8a8'],
  Healthcare: ['#1f3366', '#4a67ad', '#cfe0f5'],
  Education: ['#2d2a5a', '#5b5aa8', '#e2d9f3'],
  Fintech: ['#14214a', '#2d4785', '#d9c27a'],
  'Clean energy': ['#2b3a55', '#c9a640', '#f6e7b4'],
  'Water & environment': ['#123c4f', '#2f86a6', '#cdeef5'],
  'Food & hospitality': ['#4a2f1d', '#a0703c', '#f3dfbf'],
  'Logistics & trade': ['#232b3d', '#55627f', '#d6dbe6'],
  'Real estate & housing': ['#3a3326', '#8a7550', '#efe4cf'],
  'Retail & e-commerce': ['#3a1f3a', '#8a4f7f', '#f0d9ea'],
  'Community & care': ['#1f3366', '#6e6225', '#f1e6c3'],
  Marine: ['#0f2f4f', '#2e6da4', '#c9e3f5'],
  Technology: ['#1c2742', '#3a5699', '#c6d3f1'],
}

export function StartupCover({
  sector,
  name,
  className = '',
  children,
  large = false,
}: {
  sector: string
  name: string
  className?: string
  children?: ReactNode
  large?: boolean
}) {
  const [a, b, c] = coverPalettes[sector] ?? coverPalettes.Technology
  const Icon = iconForSector(sector)
  return (
    <div
      className={`relative overflow-hidden ${className}`}
      style={{ background: `linear-gradient(135deg, ${a} 0%, ${b} 58%, ${c} 130%)` }}
      aria-label={`${name} cover`}
    >
      <div
        className="absolute inset-0 opacity-40"
        style={{
          background:
            'radial-gradient(60% 80% at 85% 10%, rgba(255,255,255,0.35), transparent 60%), radial-gradient(50% 60% at 0% 100%, rgba(0,0,0,0.35), transparent 70%)',
        }}
      />
      <Icon
        strokeWidth={1}
        className={`pointer-events-none absolute text-white/15 ${large ? '-right-10 -bottom-12 h-80 w-80' : '-right-6 -bottom-8 h-40 w-40'}`}
      />
      {children}
    </div>
  )
}

export function Logo({ name, sector, size = 44 }: { name: string; sector: string; size?: number }) {
  const [a, b] = coverPalettes[sector] ?? coverPalettes.Technology
  const initials = name
    .split(/\s+/)
    .filter((w) => /[A-Za-z]/.test(w[0] ?? ''))
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
  return (
    <span
      className="grid shrink-0 place-items-center rounded-xl font-semibold text-white shadow-md ring-2 ring-white"
      style={{ width: size, height: size, fontSize: size * 0.36, background: `linear-gradient(140deg, ${a}, ${b})` }}
    >
      {initials || name[0]}
    </span>
  )
}

type Tone = 'green' | 'gold' | 'blue' | 'red' | 'grey'

const toneClass: Record<Tone, string> = {
  green: 'border-emerald-600/25 bg-emerald-50 text-emerald-700',
  gold: 'border-gold-500/35 bg-gold-100 text-gold-700',
  blue: 'border-brand-500/25 bg-brand-100 text-brand-700',
  red: 'border-rose-500/25 bg-rose-50 text-rose-700',
  grey: 'border-smoke-500/25 bg-white/80 text-smoke-300',
}

export function Pill({ tone = 'blue', children, className = '' }: { tone?: Tone; children: ReactNode; className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${toneClass[tone]} ${className}`}
    >
      {children}
    </span>
  )
}

export function SdgBadge({ id, size = 'sm', withName = false }: { id: number; size?: 'sm' | 'md'; withName?: boolean }) {
  const sdg = sdgById[id]
  if (!sdg) return null
  const box = size === 'md' ? 'h-9 w-9 text-sm' : 'h-6 w-6 text-[10px]'
  return (
    <span className="inline-flex items-center gap-2" title={`SDG ${id}: ${sdg.name}`}>
      <span className={`grid shrink-0 place-items-center rounded-md font-bold text-white ${box}`} style={{ background: sdg.color }}>
        {id}
      </span>
      {withName && <span className="text-xs leading-tight text-smoke-100">{sdg.name}</span>}
    </span>
  )
}

/** Ring gauge in the style of the app's Data Insights screen. */
export function Ring({
  value,
  size = 88,
  stroke = 8,
  color = '#2d4785',
  label,
  sublabel,
}: {
  value: number
  size?: number
  stroke?: number
  color?: string
  label?: ReactNode
  sublabel?: ReactNode
}) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const v = Math.max(0, Math.min(100, value))
  return (
    <div className="relative grid shrink-0 place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(45,71,133,0.1)" strokeWidth={stroke} />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c * (1 - v / 100) }}
          transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center leading-tight">
        <div>
          <div className="font-numeric font-semibold text-ink" style={{ fontSize: size * 0.22 }}>
            {label ?? Math.round(v)}
          </div>
          {sublabel && <div className="text-[10px] text-smoke-300">{sublabel}</div>}
        </div>
      </div>
    </div>
  )
}

export function MaqasidBars({ values, highlight = [] }: { values: Record<MaqasidKey, number>; highlight?: MaqasidKey[] }) {
  return (
    <div className="space-y-3">
      {MAQASID.map((m) => {
        const v = values[m.key] ?? 0
        const on = highlight.includes(m.key)
        return (
          <div key={m.key}>
            <div className="flex items-baseline justify-between text-xs">
              <span className={on ? 'font-semibold text-brand-800' : 'text-smoke-300'}>
                {m.name} <span className="text-smoke-500">· {m.short}</span>
              </span>
              <span className="font-numeric text-smoke-300">{v}%</span>
            </div>
            <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-brand-900/8">
              <motion.div
                className="h-full rounded-full"
                style={{ background: on ? 'linear-gradient(90deg,#2d4785,#9db2e6)' : 'linear-gradient(90deg,#9aa6c4,#c6d3f1)' }}
                initial={{ width: 0 }}
                whileInView={{ width: `${v}%` }}
                viewport={{ once: true }}
                transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              />
            </div>
          </div>
        )
      })}
    </div>
  )
}

/** "Our **Certifications**" style heading used throughout the app. */
export function SplitTitle({ light, bold, as = 'h1', className = '' }: { light: string; bold: string; as?: 'h1' | 'h2' | 'h3'; className?: string }) {
  const Tag = as
  return (
    <Tag className={`title-split ${className}`}>
      {light} <b>{bold}</b>
    </Tag>
  )
}

export function Spinner({ className = '' }: { className?: string }) {
  return (
    <span
      className={`inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-r-transparent ${className}`}
      aria-hidden
    />
  )
}

export function EmptyState({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children?: ReactNode }) {
  return (
    <div className="frost-card rounded-3xl px-6 py-14 text-center">
      <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-brand-100 text-brand-700">
        <Icon size={22} />
      </span>
      <p className="mt-4 text-base font-semibold text-ink">{title}</p>
      {children && <div className="mx-auto mt-2 max-w-sm text-sm text-smoke-300">{children}</div>}
    </div>
  )
}

