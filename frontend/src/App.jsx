import { Routes, Route, Navigate, useNavigate } from 'react-router-dom'
import { useEffect } from 'react'
import { useAuthStore } from '@/stores/authStore'

import ForkScreen from '@/pages/ForkScreen'
import LandingPage from '@/pages/LandingPage'
import SanctuaryEntry from '@/pages/sanctuary/SanctuaryEntry'
import NamePicker from '@/pages/sanctuary/NamePicker'
import Welcome from '@/pages/sanctuary/Welcome'
import ListeningRoom from '@/pages/sanctuary/ListeningRoom'
import ShepherdBridge from '@/pages/sanctuary/ShepherdBridge'
import Letters from '@/pages/sanctuary/Letters'
import Exit from '@/pages/sanctuary/Exit'
import PulseScreen from '@/pages/PulseScreen'
import HomeScreen from '@/pages/HomeScreen'
import ProfileScreen from '@/pages/ProfileScreen'
import AuthCallback from '@/pages/AuthCallback'
import FlockDashboard from '@/pages/shepherd/FlockDashboard'
import CrookScreen from '@/pages/shepherd/CrookScreen'
import CareCovenant from '@/pages/shepherd/CareCovenant'
import ShepherdOnboarding from '@/pages/shepherd/ShepherdOnboarding'
import CouncilDashboard from '@/pages/CouncilDashboard'

import ChurchDashboard from '@/pages/church/ChurchDashboard'
import ChurchMembers from '@/pages/church/ChurchMembers'
import ChurchFlocks from '@/pages/church/ChurchFlocks'
import ChurchShepherds from '@/pages/church/ChurchShepherds'
import ChurchReports from '@/pages/church/ChurchReports'
import ChurchDiscovery from '@/pages/church/ChurchDiscovery'
import ChurchSettings from '@/pages/church/ChurchSettings'
import ChurchProfile from '@/pages/church/ChurchProfile'
import ChurchEvents from '@/pages/church/ChurchEvents'
import OnboardingStep1 from '@/pages/church/onboarding/OnboardingStep1'
import OnboardingStep2 from '@/pages/church/onboarding/OnboardingStep2'
import OnboardingStep3 from '@/pages/church/onboarding/OnboardingStep3'
import OnboardingStep4 from '@/pages/church/onboarding/OnboardingStep4'
import OnboardingStep5 from '@/pages/church/onboarding/OnboardingStep5'
import OnboardingStep6 from '@/pages/church/onboarding/OnboardingStep6'
import OnboardingStep7 from '@/pages/church/onboarding/OnboardingStep7'
import OnboardingStep8 from '@/pages/church/onboarding/OnboardingStep8'

function CandleLoader() {
  return (
    <div className="min-h-screen bg-shepherd-cream flex items-center justify-center">
      <div className="breathing w-3 h-3 rounded-full bg-shepherd-gold" />
    </div>
  )
}

function ProtectedRoute({ children, allowedRoles }) {
  const { user, isLoading, isAuthenticated } = useAuthStore()

  if (isLoading) return <CandleLoader />
  if (!isAuthenticated) return <Navigate to="/get-started" replace />

  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    return <Navigate to="/home" replace />
  }

  return children
}

function ChurchProtectedRoute({ children }) {
  const { user, isLoading, isAuthenticated } = useAuthStore()

  if (isLoading) return <CandleLoader />
  if (!isAuthenticated) return <Navigate to="/get-started" replace />

  if (!['CHURCH_ADMIN', 'PASTOR', 'LEAD_SHEPHERD'].includes(user?.role)) {
    return <Navigate to="/home" replace />
  }

  return children
}

function OnboardingRoute({ children }) {
  const { user, isLoading, isAuthenticated } = useAuthStore()

  if (isLoading) return <CandleLoader />
  if (!isAuthenticated) return <Navigate to="/get-started" replace />

  if (user?.onboardingComplete && user?.orgId) {
    const code = user.orgCode || user.organization?.code || 'default'
    return <Navigate to={`/church/${code}/dashboard`} replace />
  }

  return children
}

function LandingGuard({ children }) {
  const { user, isLoading, isAuthenticated } = useAuthStore()
  const resolveRoute = useAuthStore((s) => s.resolveRoute)

  if (!isLoading && isAuthenticated && user) {
    const dest = resolveRoute(user)
    return <Navigate to={dest} replace />
  }

  return children
}

export default function App() {
  const checkAuth = useAuthStore((s) => s.checkAuth)
  const isLoading = useAuthStore((s) => s.isLoading)

  useEffect(() => {
    checkAuth()
  }, [checkAuth])

  if (isLoading) return <CandleLoader />

  return (
    <Routes>
      <Route path="/" element={<LandingGuard><LandingPage /></LandingGuard>} />
      <Route path="/get-started" element={<ForkScreen />} />
      <Route path="/signin" element={<ForkScreen />} />

      {/* Sanctuary — fully public */}
      <Route path="/sanctuary" element={<SanctuaryEntry />} />
      <Route path="/sanctuary/name" element={<NamePicker />} />
      <Route path="/sanctuary/welcome" element={<Welcome />} />
      <Route path="/sanctuary/listen" element={<ListeningRoom />} />
      <Route path="/sanctuary/listening/:sessionToken" element={<ListeningRoom />} />
      <Route path="/sanctuary/shepherd" element={<ShepherdBridge />} />
      <Route path="/sanctuary/letters" element={<Letters />} />
      <Route path="/sanctuary/exit" element={<Exit />} />

      {/* Auth callback from Express */}
      <Route path="/auth/callback" element={<AuthCallback />} />

      {/* Church onboarding */}
      <Route path="/church/onboarding/step-1" element={<OnboardingRoute><OnboardingStep1 /></OnboardingRoute>} />
      <Route path="/church/onboarding/step-2" element={<OnboardingRoute><OnboardingStep2 /></OnboardingRoute>} />
      <Route path="/church/onboarding/step-3" element={<OnboardingRoute><OnboardingStep3 /></OnboardingRoute>} />
      <Route path="/church/onboarding/step-4" element={<OnboardingRoute><OnboardingStep4 /></OnboardingRoute>} />
      <Route path="/church/onboarding/step-5" element={<OnboardingRoute><OnboardingStep5 /></OnboardingRoute>} />
      <Route path="/church/onboarding/step-6" element={<OnboardingRoute><OnboardingStep6 /></OnboardingRoute>} />
      <Route path="/church/onboarding/step-7" element={<OnboardingRoute><OnboardingStep7 /></OnboardingRoute>} />
      <Route path="/church/onboarding/step-8" element={<OnboardingRoute><OnboardingStep8 /></OnboardingRoute>} />

      {/* Member routes */}
      <Route path="/home" element={<ProtectedRoute><HomeScreen /></ProtectedRoute>} />
      <Route path="/pulse" element={<ProtectedRoute><PulseScreen /></ProtectedRoute>} />
      <Route path="/profile" element={<ProtectedRoute><ProfileScreen /></ProtectedRoute>} />

      {/* Shepherd routes */}
      <Route path="/shepherd/covenant" element={<ProtectedRoute allowedRoles={['SHEPHERD', 'LEAD_SHEPHERD', 'PASTOR']}><CareCovenant /></ProtectedRoute>} />
      <Route path="/shepherd/onboarding" element={<ProtectedRoute allowedRoles={['SHEPHERD', 'LEAD_SHEPHERD', 'PASTOR']}><ShepherdOnboarding /></ProtectedRoute>} />
      <Route path="/shepherd/flock" element={<ProtectedRoute allowedRoles={['SHEPHERD', 'LEAD_SHEPHERD', 'PASTOR']}><FlockDashboard /></ProtectedRoute>} />
      <Route path="/shepherd/crook/:alertId" element={<ProtectedRoute allowedRoles={['SHEPHERD', 'LEAD_SHEPHERD', 'PASTOR']}><CrookScreen /></ProtectedRoute>} />

      {/* Council routes */}
      <Route path="/council" element={<ProtectedRoute allowedRoles={['LEAD_SHEPHERD', 'PASTOR']}><CouncilDashboard /></ProtectedRoute>} />

      {/* Church admin portal */}
      <Route path="/church/:code/dashboard" element={<ChurchProtectedRoute><ChurchDashboard /></ChurchProtectedRoute>} />
      <Route path="/church/:code/members" element={<ChurchProtectedRoute><ChurchMembers /></ChurchProtectedRoute>} />
      <Route path="/church/:code/flocks" element={<ChurchProtectedRoute><ChurchFlocks /></ChurchProtectedRoute>} />
      <Route path="/church/:code/shepherds" element={<ChurchProtectedRoute><ChurchShepherds /></ChurchProtectedRoute>} />
      <Route path="/church/:code/reports" element={<ChurchProtectedRoute><ChurchReports /></ChurchProtectedRoute>} />
      <Route path="/church/:code/discovery" element={<ChurchProtectedRoute><ChurchDiscovery /></ChurchProtectedRoute>} />
      <Route path="/church/:code/settings" element={<ChurchProtectedRoute><ChurchSettings /></ChurchProtectedRoute>} />
      <Route path="/church/:code/profile" element={<ChurchProtectedRoute><ChurchProfile /></ChurchProtectedRoute>} />
      <Route path="/church/:code/events" element={<ChurchProtectedRoute><ChurchEvents /></ChurchProtectedRoute>} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
