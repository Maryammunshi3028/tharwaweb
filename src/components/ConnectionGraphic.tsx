import { motion } from 'motion/react'
import { TrendingUp, Store } from 'lucide-react'

/**
 * Original line-art asset: two outlined nodes (investor / SME) linked by an
 * animated connecting path, with a traveling pulse. Stands in for a literal
 * handshake photo — same "two sides meeting" idea, drawn as brand line art
 * instead of licensed stock imagery.
 */
export default function ConnectionGraphic({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 140" className={className} fill="none">
      <defs>
        <linearGradient id="conn-line" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#5f93e0" />
          <stop offset="100%" stopColor="#dcb876" />
        </linearGradient>
      </defs>

      {/* orbit rings */}
      <circle cx="70" cy="70" r="46" stroke="#5f93e0" strokeOpacity="0.18" strokeWidth="1" />
      <circle cx="330" cy="70" r="46" stroke="#dcb876" strokeOpacity="0.18" strokeWidth="1" />

      {/* connecting path */}
      <motion.path
        d="M 116 70 C 180 20, 220 120, 284 70"
        stroke="url(#conn-line)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray="6 8"
        initial={{ pathLength: 0, opacity: 0 }}
        whileInView={{ pathLength: 1, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
      />

      {/* traveling pulse */}
      <motion.circle
        r="4"
        fill="#dcb876"
        initial={{ opacity: 0 }}
        whileInView={{
          opacity: [0, 1, 1, 0],
          offsetDistance: ['0%', '0%', '100%', '100%'],
        }}
        viewport={{ once: true }}
        transition={{ duration: 2.6, delay: 1, repeat: Infinity, repeatDelay: 1.2, ease: 'easeInOut' }}
        style={{ offsetPath: "path('M 116 70 C 180 20, 220 120, 284 70')" }}
      />

      {/* investor node */}
      <circle cx="70" cy="70" r="28" fill="#101a30" stroke="#5f93e0" strokeOpacity="0.5" strokeWidth="1.5" />
      <foreignObject x="54" y="54" width="32" height="32">
        <div className="grid h-8 w-8 place-items-center text-blue-300">
          <TrendingUp size={18} />
        </div>
      </foreignObject>
      <text x="70" y="118" textAnchor="middle" className="fill-smoke-300 text-[10px] uppercase tracking-[0.1em]">
        Investor
      </text>

      {/* SME node */}
      <circle cx="330" cy="70" r="28" fill="#101a30" stroke="#dcb876" strokeOpacity="0.5" strokeWidth="1.5" />
      <foreignObject x="314" y="54" width="32" height="32">
        <div className="grid h-8 w-8 place-items-center text-gold-300">
          <Store size={18} />
        </div>
      </foreignObject>
      <text x="330" y="118" textAnchor="middle" className="fill-smoke-300 text-[10px] uppercase tracking-[0.1em]">
        Local SME
      </text>
    </svg>
  )
}
