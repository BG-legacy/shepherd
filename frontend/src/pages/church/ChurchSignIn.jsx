import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuthStore } from '@/stores/authStore'

function FlameIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 24 32" fill="none" className={className}>
      <path
        d="M12 2C8 8 4 12 4 18a8 8 0 0016 0c0-6-4-10-8-16z"
        stroke="currentColor"
        strokeWidth="1.5"
        fill="currentColor"
        fillOpacity="0.15"
      />
      <path
        d="M12 10c-2 3-4 5-4 8a4 4 0 008 0c0-3-2-5-4-8z"
        fill="currentColor"
        fillOpacity="0.3"
      />
      <style>{`
        @keyframes flicker {
          0%, 100% { opacity: 0.9; transform: scaleY(1) translateX(0); }
          25% { opacity: 1; transform: scaleY(1.03) translateX(0.5px); }
          50% { opacity: 0.85; transform: scaleY(0.97) translateX(-0.3px); }
          75% { opacity: 0.95; transform: scaleY(1.01) translateX(0.2px); }
        }
      `}</style>
    </svg>
  )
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

export default function ChurchSignIn() {
  const navigate = useNavigate()
  const signInWithGoogleChurch = useAuthStore(s => s.signInWithGoogleChurch)
  const isLoading = useAuthStore(s => s.isLoading)

  const [error, setError] = useState('')
  const [buttonState, setButtonState] = useState('idle') // idle | loading | error
  const [showRegisterInfo, setShowRegisterInfo] = useState(false)

  const handleGoogle = async () => {
    console.log('%c[ChurchSignIn] handleGoogle clicked', 'color: #00aaff; font-weight: bold; font-size: 14px')
    console.log('%c[ChurchSignIn] localStorage BEFORE:', 'color: #00aaff; font-weight: bold', localStorage.getItem('shepherd_login_type'))
    setError('')
    setButtonState('loading')
    try {
      await signInWithGoogleChurch()
      console.log('%c[ChurchSignIn] signInWithGoogleChurch succeeded — browser should redirect to Google now', 'color: #00aaff; font-weight: bold; font-size: 14px')
      console.log('%c[ChurchSignIn] localStorage AFTER:', 'color: #00aaff; font-weight: bold', localStorage.getItem('shepherd_login_type'))
    } catch (err) {
      console.error('%c[ChurchSignIn] signInWithGoogleChurch FAILED:', 'color: #ff0000; font-weight: bold; font-size: 14px', err)
      setButtonState('error')
      if (err?.message?.includes('cancelled') || err?.message?.includes('popup_closed')) {
        setError('no_problem')
      } else {
        setError(err?.message || 'network')
      }
    }
  }

  return (
    <div className="min-h-screen bg-shepherd-cream">
      <div className="grain-overlay pointer-events-none fixed inset-0 z-0" />

      {/* Gold radial glow */}
      <div
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background: 'radial-gradient(circle at 50% 45%, rgba(212,168,83,0.06) 0%, transparent 60%)',
        }}
      />

      <div className="relative z-10 flex min-h-screen items-center justify-center px-5">
        <div className="w-full max-w-[440px]">
          {/* Top area — branding */}
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="mb-8 flex flex-col items-center"
          >
            <FlameIcon className="w-8 h-8 text-shepherd-gold" style={{ animation: 'flicker 3s ease-in-out infinite' }} />
            <p className="mt-3 font-display text-[22px] font-medium text-shepherd-deep">
              Shepherd
            </p>
            <p className="mt-1 font-body text-[13px] italic text-shepherd-brown">
              For churches and faith communities
            </p>
          </motion.div>

          {/* Center card */}
          <motion.div
            variants={fadeVariant}
            initial="hidden"
            animate="visible"
            className="rounded-3xl border border-shepherd-linen bg-shepherd-cream px-9 py-10"
            style={{ boxShadow: 'var(--shadow-card)' }}
          >
            <h1 className="font-display text-[26px] font-medium text-shepherd-deep leading-tight">
              Welcome to your
              <br />
              church portal.
            </h1>
            <p className="mt-2 font-body text-[14px] italic text-shepherd-brown">
              Sign in with Google to get started.
              <br />
              No password needed.
            </p>

            <div className="mt-8">
              {/* Google sign-in button */}
              <button
                onClick={handleGoogle}
                disabled={buttonState === 'loading'}
                className="flex w-full items-center justify-center gap-3 rounded-[14px] border-[1.5px] border-shepherd-linen bg-white px-6 py-4 font-ui text-[15px] font-medium text-shepherd-deep transition-all duration-200 hover:border-shepherd-gold/40 hover:bg-shepherd-gold-g hover:shadow-[var(--shadow-card)] active:scale-[0.98] disabled:opacity-70 cursor-pointer"
              >
                {buttonState === 'loading' ? (
                  <>
                    <div className="flex gap-1.5">
                      {[0, 1, 2].map(i => (
                        <div
                          key={i}
                          className="w-1.5 h-1.5 rounded-full bg-shepherd-gold"
                          style={{
                            animation: 'breathe 1.2s ease-in-out infinite',
                            animationDelay: `${i * 0.15}s`,
                          }}
                        />
                      ))}
                    </div>
                    <span className="text-shepherd-brown">Redirecting to Google…</span>
                  </>
                ) : (
                  <>
                    <GoogleIcon />
                    Continue with Google
                  </>
                )}
              </button>

              {/* Error messages — inline, never redirect */}
              <AnimatePresence>
                {error === 'no_problem' && (
                  <motion.p
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="mt-4 text-center font-body text-[13px] italic text-shepherd-brown"
                  >
                    No problem — take your time.
                  </motion.p>
                )}
                {error && error !== 'no_problem' && (
                  <motion.p
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="mt-4 text-center font-body text-[13px] italic text-shepherd-ember"
                  >
                    Something went wrong connecting to Google.
                    <br />
                    Please try again.
                  </motion.p>
                )}
              </AnimatePresence>
            </div>

            {/* Divider */}
            <div className="mt-6 flex items-center gap-3">
              <div className="flex-1 h-px bg-shepherd-linen" />
              <span className="font-ui text-[11px] font-light text-shepherd-dust">
                New to Shepherd?
              </span>
              <div className="flex-1 h-px bg-shepherd-linen" />
            </div>

            {/* Register link */}
            <div className="mt-4 text-center">
              <button
                onClick={() => setShowRegisterInfo(!showRegisterInfo)}
                className="font-ui text-[14px] text-shepherd-brown hover:text-shepherd-gold-d transition-colors cursor-pointer"
              >
                Register your church for free →
              </button>
            </div>

            {/* Registration explanation — expands smoothly */}
            <AnimatePresence>
              {showRegisterInfo && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <p className="mt-4 font-body text-[13px] italic text-shepherd-brown leading-relaxed text-center">
                    Click &lsquo;Continue with Google&rsquo; above.
                    <br />
                    If your church isn&rsquo;t registered yet,
                    <br />
                    we&rsquo;ll set everything up in the next
                    <br />
                    few minutes — step by step.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Bottom links */}
          <div className="mt-6 flex items-center justify-center gap-6">
            <button
              onClick={() => navigate('/auth/people')}
              className="font-ui text-[12px] font-light text-shepherd-dust hover:text-shepherd-brown transition-colors cursor-pointer"
            >
              Member? Sign in here
            </button>
            <a
              href="mailto:hello@shepherd.app"
              className="font-ui text-[12px] font-light text-shepherd-dust hover:text-shepherd-brown transition-colors"
            >
              Questions? Contact us
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
