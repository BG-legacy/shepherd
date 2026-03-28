import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAuthStore } from '@/stores/authStore'

export default function AuthCallback() {
  const [timedOut, setTimedOut] = useState(false)
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const checkAuth = useAuthStore((s) => s.checkAuth)
  const resolveRoute = useAuthStore((s) => s.resolveRoute)

  useEffect(() => {
    const timer = setTimeout(() => setTimedOut(true), 8000)

    async function handleCallback() {
      const intent = searchParams.get('intent') || 'member'
      const user = await checkAuth()

      if (user) {
        clearTimeout(timer)

        if (intent === 'church' || user.role === 'CHURCH_ADMIN') {
          if (!user.onboardingComplete) {
            navigate(`/church/onboarding/step-${user.onboardingStep || 1}`, { replace: true })
          } else if (user.orgId) {
            const orgCode = user.orgCode || user.organization?.code
            if (orgCode) {
              navigate(`/church/${orgCode}/dashboard`, { replace: true })
            } else {
              navigate('/church/onboarding/step-2', { replace: true })
            }
          } else {
            navigate('/church/onboarding/step-2', { replace: true })
          }
        } else {
          const dest = resolveRoute(user)
          navigate(dest, { replace: true })
        }
      }
    }

    handleCallback()
    return () => clearTimeout(timer)
  }, [])

  return (
    <div className="min-h-screen bg-shepherd-cream flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="breathing w-3 h-3 rounded-full bg-shepherd-gold" />
        {timedOut ? (
          <div className="flex flex-col items-center gap-2 text-center">
            <p className="font-body text-[14px] italic text-shepherd-brown">
              Something went wrong.
            </p>
            <a
              href="/get-started"
              className="font-body text-[13px] italic text-shepherd-gold hover:underline"
            >
              Try signing in again &rarr;
            </a>
          </div>
        ) : (
          <p className="font-body text-[14px] italic text-shepherd-brown">
            Signing you in...
          </p>
        )}
      </div>
    </div>
  )
}
