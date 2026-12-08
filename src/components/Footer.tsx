import { Link } from 'react-router-dom'
import { Mail } from 'lucide-react'
import logo from '../assets/logo.png'
import { useWaitlist } from '../context/WaitlistContext'

export default function Footer() {
  const { openWaitlist } = useWaitlist()

  return (
    <footer className="relative border-t border-white/70 bg-white/40 backdrop-blur">
      <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10">
        <div className="grid gap-12 lg:grid-cols-[1.3fr_1fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-3">
              <img src={logo} alt="TharwaQa" className="h-9 w-9 rounded-lg" />
              <span className="font-display text-lg text-ink">TharwaQa</span>
            </div>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-smoke-300">
              The Sharia-first platform connecting Qatar's local SMEs with the investors ready to
              back them.
            </p>
            <a
              href="mailto:tharwacapitalreach@gmail.com"
              className="mt-5 inline-flex items-center gap-2 text-sm text-smoke-100/80 hover:text-gold-300"
            >
              <Mail size={16} /> tharwacapitalreach@gmail.com
            </a>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-smoke-300">
              Platform
            </p>
            <ul className="mt-4 space-y-3 text-sm text-smoke-100/80">
              <li><Link to="/how-it-works" className="hover:text-gold-300">How it works</Link></li>
              <li><Link to="/opportunities" className="hover:text-gold-300">Explore opportunities</Link></li>
              <li><Link to="/investors" className="hover:text-gold-300">For investors</Link></li>
              <li><Link to="/startups" className="hover:text-gold-300">For startups &amp; SMEs</Link></li>
              <li>
                <button type="button" onClick={() => openWaitlist()} className="text-left hover:text-gold-300">
                  Create an account
                </button>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-smoke-300">
              Company
            </p>
            <ul className="mt-4 space-y-3 text-sm text-smoke-100/80">
              <li><Link to="/about" className="hover:text-gold-300">About us</Link></li>
              <li><Link to="/sharia" className="hover:text-gold-300">Sharia &amp; compliance</Link></li>
              <li><Link to="/news" className="hover:text-gold-300">News &amp; market reports</Link></li>
              <li><Link to="/faq" className="hover:text-gold-300">FAQ</Link></li>
              <li><Link to="/legal" className="hover:text-gold-300">Terms &amp; privacy</Link></li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-smoke-300">
              Regulatory status
            </p>
            <p className="mt-4 text-sm leading-relaxed text-smoke-300">
              TharwaQa is currently operating in Phase 1 — allocation, analysis, and education —
              within Qatar's regulatory sandbox. No client funds are held, pooled, or invested at
              this stage.
            </p>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-brand-900/8 pt-8 text-xs text-smoke-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} TharwaQa. Incorporated in Qatar.</p>
          <p>Built on Maqasid al-Shariah — Deen · Nafs · Aql · Nasl · Mal</p>
        </div>
      </div>
    </footer>
  )
}
