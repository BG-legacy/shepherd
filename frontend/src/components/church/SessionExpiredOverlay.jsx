import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuthStore } from '@/stores/authStore'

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

export default function SessionExpiredOverlay({ show, onDismiss }) {
  const signInWithGoogleChurch = useAuthStore(s => s.signInWithGoogleChurch)
  const [loading, setLoading] = useState(false)

  if (!show) return null

  const handleSignIn = async () => {
    setLoading(true)
    try {
      await signInWithGoogleChurch()
    } catch {
      setLoading(false)
    }
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] flex items-center justify-center px-5"
        style={{ background: 'rgba(254,252,248,0.92)', backdropFilter: 'blur(8px)' }}
      >
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl border border-shepherd-linen bg-shepherd-cream p-10 max-w-[420px] w-full text-center shadow-[var(--shadow-float)]"
        >
          <p className="font-display text-[22px] font-medium text-shepherd-deep">
            Your session expired.
          </p>
          <p className="mt-2 font-body text-[14px] italic text-shepherd-brown">
            Sign in again to continue where you left off.
          </p>

          <button
            onClick={handleSignIn}
            disabled={loading}
            className="mt-6 flex w-full items-center justify-center gap-3 rounded-[14px] border-[1.5px] border-shepherd-linen bg-white px-6 py-4 font-ui text-[15px] font-medium text-shepherd-deep transition-all hover:border-shepherd-gold/40 hover:bg-shepherd-gold-g disabled:opacity-60 cursor-pointer"
          >
            <GoogleIcon />
            {loading ? 'Signing in…' : 'Continue with Google'}
          </button>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
