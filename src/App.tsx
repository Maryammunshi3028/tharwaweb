import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import ScrollToTop from './components/ScrollToTop'
import IntroSplash from './components/IntroSplash'
import AppShell, { RequireAuth } from './components/platform/AppShell'
import Home from './pages/Home'
import HowItWorks from './pages/HowItWorks'
import About from './pages/About'
import Sharia from './pages/Sharia'
import Faq from './pages/Faq'
import News from './pages/News'
import Opportunities from './pages/Opportunities'
import OpportunityDetail from './pages/OpportunityDetail'
import { ForInvestors, ForStartups } from './pages/Audiences'
import Legal from './pages/Legal'
import SignUp from './pages/auth/SignUp'
import Login from './pages/auth/Login'
import { ForgotPassword, ResetPassword } from './pages/auth/PasswordReset'
import InvestorOnboarding from './pages/onboarding/InvestorOnboarding'
import StartupOnboarding from './pages/onboarding/StartupOnboarding'
import InvestorHome from './pages/dashboard/InvestorHome'
import InvestorInterests from './pages/dashboard/InvestorInterests'
import StartupHome from './pages/dashboard/StartupHome'
import {
  InvestorExplore,
  InvestorPreferencesPage,
  StartupInterestsPage,
  StartupListingPage,
} from './pages/dashboard/misc'
import NotFound from './pages/NotFound'
import RouteSeo from './seo/RouteSeo'
import AdminOverview from './pages/admin/AdminOverview'
import AdminStartups from './pages/admin/AdminStartups'
import AdminStartupEditor from './pages/admin/AdminStartupEditor'
import { AdminInterests, AdminUsers } from './pages/admin/AdminLists'

function App() {
  return (
    <>
      <IntroSplash />
      <ScrollToTop />
      <RouteSeo />
      <Routes>
        {/* Public marketing site + directory */}
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="how-it-works" element={<HowItWorks />} />
          <Route path="about" element={<About />} />
          <Route path="sharia" element={<Sharia />} />
          <Route path="faq" element={<Faq />} />
          <Route path="news" element={<News />} />
          <Route path="opportunities" element={<Opportunities />} />
          <Route path="opportunities/:slug" element={<OpportunityDetail />} />
          <Route path="investors" element={<ForInvestors />} />
          <Route path="startups" element={<ForStartups />} />
          <Route path="legal" element={<Legal />} />
          <Route path="*" element={<NotFound />} />
        </Route>

        {/* Auth & onboarding */}
        <Route path="signup" element={<SignUp />} />
        <Route path="login" element={<Login />} />
        <Route path="forgot-password" element={<ForgotPassword />} />
        <Route path="reset-password" element={<ResetPassword />} />
        <Route
          path="onboarding/investor"
          element={
            <RequireAuth role="investor" onboarded={false}>
              <InvestorOnboarding />
            </RequireAuth>
          }
        />
        <Route
          path="onboarding/startup"
          element={
            <RequireAuth role="startup" onboarded={false}>
              <StartupOnboarding />
            </RequireAuth>
          }
        />

        {/* Investor app */}
        <Route path="dashboard" element={<AppShell role="investor" />}>
          <Route index element={<InvestorHome />} />
          <Route path="explore" element={<InvestorExplore />} />
          <Route path="interests" element={<InvestorInterests />} />
          <Route path="preferences" element={<InvestorPreferencesPage />} />
        </Route>

        {/* Startup app */}
        <Route path="startup" element={<AppShell role="startup" />}>
          <Route index element={<StartupHome />} />
          <Route path="listing" element={<StartupListingPage />} />
          <Route path="interests" element={<StartupInterestsPage />} />
        </Route>

        {/* TharwaQa admin */}
        <Route path="admin" element={<AppShell role="admin" />}>
          <Route index element={<AdminOverview />} />
          <Route path="startups" element={<AdminStartups />} />
          <Route path="startups/:id" element={<AdminStartupEditor />} />
          <Route path="review" element={<AdminStartups reviewOnly />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="interests" element={<AdminInterests />} />
        </Route>
      </Routes>
    </>
  )
}

export default App
