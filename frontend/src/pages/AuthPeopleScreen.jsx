import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { CandleSVG } from '@/components/sanctuary/CandleSVG'
import { useAuthStore } from '@/stores/authStore'

function navigateByRole(navigate, profile) {
  if (!profile) {
    navigate('/home', { replace: true })
    return
  }
  const role = profile?.role
  if (role === 'church_admin') {
    navigate(`/church/${profile.org_code || 'default'}/dashboard`, { replace: true })
  } else if (role === 'shepherd' && !profile.covenant_accepted_at) {
    navigate('/shepherd/covenant', { replace: true })
  } else if (role === 'shepherd') {
    navigate('/shepherd/flock', { replace: true })
  } else if (role === 'lead_shepherd' || role === 'pastor') {
    navigate('/council', { replace: true })
  } else {
    navigate('/home', { replace: true })
  }
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden>
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" />
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18A10.96 10.96 0 001 12c0 1.77.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05" />
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
    </svg>
  )
}

const fadeVariant = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] } },
}

export default function AuthPeopleScreen() {
  const navigate = useNavigate()
  const signInWithGoogle = useAuthStore(s => s.signInWithGoogle)
  const user = useAuthStore(s => s.user)
  const profile = useAuthStore(s => s.profile)
  const isLoading = useAuthStore(s => s.isLoading)

  const [error, setError] = useState('')

  useEffect(() => {
    if (user && !isLoading) navigateByRole(navigate, profile)
  }, [user, profile, isLoading, navigate])

  const handleGoogle = async () => {
    setError('')
    try {
      await signInWithGoogle()
    } catch (err) {
      setError(err?.message || 'Could not sign in. Please try again.')
    }
  }

  return (
    <div className="min-h-screen bg-shepherd-cream">
      <div className="grain-overlay pointer-events-none fixed inset-0 z-0" />

      <div className="relative z-10 flex min-h-screen items-center justify-center px-5">
        <div className="w-full max-w-[400px]">

          <button
            onClick={() => navigate('/get-started')}
            className="mb-8 flex items-center gap-2 font-ui text-[13px] text-shepherd-dust hover:text-shepherd-brown transition-colors cursor-pointer"
          >
            <svg viewBox="0 0 16 16" fill="none" className="w-4 h-4">
              <path d="M10 4L6 8l4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Back
          </button>

          <div className="mb-6">
            <CandleSVG size={24} />
          </div>

          <motion.div variants={fadeVariant} initial="hidden" animate="visible">
            <h1 className="font-display text-2xl font-medium text-shepherd-deep">
              Welcome back.
            </h1>
            <p className="mt-2 mb-8 font-body text-[14px] italic text-shepherd-brown">
              Sign in with your Google account to join your community.
            </p>

            {error && (
              <p className="mb-4 font-ui text-[12px] text-shepherd-ember" role="alert">{error}</p>
            )}

            <button
              onClick={handleGoogle}
              disabled={isLoading}
              className="flex w-full items-center justify-center gap-3 rounded-[14px] border border-shepherd-linen bg-white px-5 py-4 font-ui text-[15px] font-medium text-shepherd-deep shadow-sm transition-all duration-200 hover:border-shepherd-gold/40 hover:shadow-md active:scale-[0.98] disabled:opacity-50 cursor-pointer"
            >
              <GoogleIcon />
              Continue with Google
            </button>

            <p className="mt-6 text-center font-body text-[11px] italic text-shepherd-dust leading-relaxed">
              We only use your email to identify you.
              <br />
              Nothing is posted or shared.
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
