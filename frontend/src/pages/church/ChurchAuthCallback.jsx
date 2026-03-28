import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

/**
 * Fallback: if anyone lands on /church/auth/callback,
 * redirect to /auth/callback which handles all OAuth flows.
 */
export default function ChurchAuthCallback() {
  const navigate = useNavigate()

  useEffect(() => {
    const hash = window.location.hash
    const search = window.location.search
    navigate(`/auth/callback${search}${hash}`, { replace: true })
  }, [navigate])

  return (
    <div className="min-h-screen bg-shepherd-cream flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="breathing w-3 h-3 rounded-full bg-shepherd-gold" />
        <p className="font-ui text-sm text-shepherd-brown">Getting things ready…</p>
      </div>
    </div>
  )
}
