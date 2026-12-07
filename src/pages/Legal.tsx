import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { SplitTitle } from '../components/platform/ui'
import { useDocumentTitle } from '../lib/hooks'

const sections = [
  {
    id: 'terms',
    title: 'Terms of Use',
    body: [
      'TharwaQa is operated by TharwaQa LLC, a company registered with the Qatar Financial Centre. By creating an account you agree to use the platform only for lawful purposes and to provide accurate information.',
      'In Phase 1, TharwaQa is an information, analysis and introduction service. Listings, match scores and Shariah screenings are provided for discovery and education only.',
      'Investors and businesses are responsible for their own due diligence, negotiations and agreements, which take place outside the platform.',
      'We may suspend listings or accounts that breach these terms, our Shariah standards or applicable Qatari law.',
    ],
  },
  {
    id: 'privacy',
    title: 'Privacy Policy',
    body: [
      'We collect your name, contact details and the preferences you choose to give us — including religious and ethical preferences — solely to personalise the platform, comply with law, and produce analytics for you.',
      'When you submit an Expression of Interest, your name, email, phone (if provided), intended range and message are shared with that business. Founders’ contact details are shared with you in return.',
      'Data is stored encrypted, access is restricted by role, and we keep it no longer than necessary. You may request access, correction or deletion at any time by emailing tharwacapitalreach@gmail.com.',
      'Our practices are designed to align with the QFC Data Protection Regulations 2021 and Qatar Law No. 13 of 2016 on Personal Data Privacy Protection.',
    ],
  },
  {
    id: 'non-advisory',
    title: 'Non-advisory & non-custodial disclosure',
    body: [
      'TharwaQa does not provide personal financial advice, discretionary portfolio management or investment execution.',
      'TharwaQa does not hold, pool, transfer or custody client funds. Any amount you enter is used for analysis only.',
      'Past performance and projected timelines are not guarantees. All investments carry risk, including loss of capital.',
    ],
  },
  {
    id: 'shariah',
    title: 'Shariah interpretation disclaimer',
    body: [
      'Shariah screenings reflect the methodology and rulings of the TharwaQa Shariah Board, guided by AAOIFI standards and the four Sunni schools of thought.',
      'Scholars may reasonably differ. Where your chosen madhhab takes a different view, we aim to note it — but you remain responsible for your own religious decisions.',
      'Concerns about a ruling can be raised from your account and are escalated to the Shariah Board for review.',
    ],
  },
]

export default function Legal() {
  useDocumentTitle('Legal')
  const { hash } = useLocation()
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [hash])

  return (
    <div className="mx-auto max-w-3xl px-6 pt-36 pb-28">
      <SplitTitle light="Legal &" bold="Disclosures" className="text-4xl text-ink lg:text-5xl" />
      <p className="mt-4 rounded-2xl bg-gold-100 px-4 py-3 text-sm text-gold-700">
        Draft for review — these summaries will be replaced by the final documents approved by our legal advisers.
      </p>
      <div className="mt-10 space-y-6">
        {sections.map((s) => (
          <section key={s.id} id={s.id} className="frost-card scroll-mt-28 rounded-3xl p-7">
            <h2 className="text-2xl font-light text-ink">{s.title}</h2>
            <div className="mt-4 space-y-3 text-sm leading-relaxed text-smoke-300">
              {s.body.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}
