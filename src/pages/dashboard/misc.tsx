import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useDocumentTitle } from '../../lib/hooks'
import { SplitTitle, Spinner } from '../../components/platform/ui'
import { InvestorPreferencesWizard } from '../onboarding/InvestorOnboarding'
import { StartupListingWizard } from '../onboarding/StartupOnboarding'
import Opportunities from '../Opportunities'
import { InterestList, useMyStartup } from './StartupHome'

export function InvestorExplore() {
  return <Opportunities embedded />
}

export function InvestorPreferencesPage() {
  useDocumentTitle('Preferences')
  const { profile } = useAuth()
  const navigate = useNavigate()
  return (
    <div>
      <SplitTitle light="Your" bold="Preferences" className="text-3xl text-ink" />
      <p className="mt-2 max-w-2xl text-sm text-smoke-300">
        Change your Maqasid priorities, SDGs or halal tolerance at any time — every match score recalculates instantly.
      </p>
      <div className="mt-6">
        <InvestorPreferencesWizard initial={profile?.preferences} finishLabel="Save preferences" onSaved={() => navigate('/dashboard')} />
      </div>
    </div>
  )
}

export function StartupListingPage() {
  useDocumentTitle('My listing')
  const navigate = useNavigate()
  return (
    <div>
      <SplitTitle light="My" bold="Listing" className="text-3xl text-ink" />
      <div className="mt-6">
        <StartupListingWizard mode="edit" onDone={() => navigate('/startup')} />
      </div>
    </div>
  )
}

export function StartupInterestsPage() {
  useDocumentTitle('Investor interest')
  const { startup, interests, updateInterest } = useMyStartup()
  if (startup === undefined)
    return (
      <div className="grid place-items-center py-32 text-brand-700">
        <Spinner className="h-6 w-6" />
      </div>
    )
  return (
    <div>
      <SplitTitle light="Investor" bold="Interest" className="text-3xl text-ink" />
      <p className="mt-2 max-w-2xl text-sm text-smoke-300">
        Investors who expressed interest in {startup?.name ?? 'your listing'}. They can already see your contact details —
        reach out, then update the status so both sides can track progress.
      </p>
      <div className="mt-6">
        <InterestList interests={interests} onUpdate={updateInterest} live={startup?.status === 'published'} />
      </div>
    </div>
  )
}
