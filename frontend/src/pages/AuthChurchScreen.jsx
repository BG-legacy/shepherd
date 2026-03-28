import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/stores/authStore'

/**
 * Legacy route: /auth/church
 * Redirects to the new church sign-in flow.
 * Keeps old URL working so no bookmarks break.
 */
export default function AuthChurchScreen() {
  const navigate = useNavigate()
  const user = useAuthStore(s => s.user)
  const profile = useAuthStore(s => s.profile)
  const isLoading = useAuthStore(s => s.isLoading)
  const resolveChurchRoute = useAuthStore(s => s.resolveChurchRoute)

  useEffect(() => {
    if (isLoading) return

    if (user && profile) {
      const destination = resolveChurchRoute(profile)
      navigate(destination, { replace: true })
    } else {
      navigate('/church/signin', { replace: true })
    }
  }, [user, profile, isLoading, navigate, resolveChurchRoute])

  return (
    <div className="min-h-screen bg-shepherd-cream flex items-center justify-center">
      <div className="breathing w-3 h-3 rounded-full bg-shepherd-gold" />
    </div>
  )
}
