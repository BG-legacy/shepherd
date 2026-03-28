import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { CandleSVG } from '@/components/sanctuary/CandleSVG'
import { useAuthStore } from '@/stores/authStore'
import { BACKEND_URL } from '@/lib/api'

function ArchSVG({ className = '' }) {
  return (
    <svg viewBox="0 0 44 56" fill="none" className={className}>
      <path
        d="M4 56V24C4 12.5 12 4 22 4s18 8.5 18 20v32"
        stroke="currentColor"
        strokeWidth="1.5"
        fill="none"
      />
      <path
        d="M10 56V28c0-8.5 5-14 12-14s12 5.5 12 14v28"
        stroke="currentColor"
        strokeWidth="1"
        opacity="0.4"
        fill="none"
      />
      <path
        d="M16 56V32c0-5 2.5-8 6-8s6 3 6 8v24"
        fill="currentColor"
        fillOpacity="0.06"
        stroke="currentColor"
        strokeWidth="0.75"
        opacity="0.3"
      />
      <line x1="4" y1="56" x2="40" y2="56" stroke="currentColor" strokeWidth="1.5" />
      <rect x="18" y="38" width="8" height="18" rx="0.5" fill="currentColor" fillOpacity="0.08" stroke="currentColor" strokeWidth="0.75" opacity="0.35" />
      <circle cx="24" cy="48" r="1" fill="currentColor" opacity="0.4" />
    </svg>
  )
}

function CandleIconSmall() {
  return (
    <svg viewBox="0 0 24 32" fill="none" className="w-[22px] h-[22px]">
      <ellipse cx="12" cy="28" rx="6" ry="3" fill="currentColor" fillOpacity="0.08" />
      <rect x="10" y="14" width="4" height="14" rx="1.5" fill="currentColor" fillOpacity="0.15" stroke="currentColor" strokeWidth="0.75" />
      <path
        d="M12 4c-2 3-3 5-3 7s1.5 3 3 3 3-1 3-3-1-4-3-7z"
        fill="currentColor"
        fillOpacity="0.3"
        stroke="currentColor"
        strokeWidth="0.75"
        style={{ animation: 'candleFlicker 4s ease-in-out infinite' }}
      />
      <ellipse
        cx="12"
        cy="8"
        rx="8"
        ry="6"
        fill="currentColor"
        fillOpacity="0.04"
        style={{ animation: 'candleGlow 3s ease-in-out infinite' }}
      />
    </svg>
  )
}

const fadeIn = {
  hidden: { opacity: 0, y: 8 },
  visible: (d) => ({
    opacity: 1,
    y: 0,
    transition: { delay: d, duration: 0.6, ease: [0.22, 1, 0.36, 1] },
  }),
}

export default function ForkScreen() {
  const navigate = useNavigate()
  const { isAuthenticated, user, isLoading } = useAuthStore()
  const resolveRoute = useAuthStore((s) => s.resolveRoute)

  useEffect(() => {
    if (!isLoading && isAuthenticated && user) {
      const dest = resolveRoute(user)
      navigate(dest, { replace: true })
    }
  }, [isLoading, isAuthenticated, user])

  function handleMemberDoor() {
    window.location.href = `${BACKEND_URL}/auth/google?intent=member`
  }

  function handleChurchDoor() {
    window.location.href = `${BACKEND_URL}/auth/google?intent=church`
  }

  return (
    <div className="relative min-h-screen bg-shepherd-cream overflow-hidden">
      <div className="grain-overlay pointer-events-none fixed inset-0 z-0" />

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5, duration: 1.5 }}
        className="pointer-events-none fixed inset-0 z-0"
      >
        <div
          className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(212,168,83,0.06), transparent 70%)' }}
        />
      </motion.div>

      <div className="relative z-10 flex min-h-screen flex-col items-center justify-center px-5 py-12">
        <div className="w-full max-w-[480px]">

          <motion.div
            custom={0}
            variants={fadeIn}
            initial="hidden"
            animate="visible"
            className="mb-12 text-center"
          >
            <h1 className="font-display text-xl font-medium text-shepherd-deep">
              Shepherd
            </h1>
            <p className="mt-1.5 font-body text-xs italic text-shepherd-brown">
              Community care, made visible.
            </p>
          </motion.div>

          <motion.div
            custom={0.2}
            variants={fadeIn}
            initial="hidden"
            animate="visible"
            className="mb-8 flex justify-center"
          >
            <CandleSVG size={32} />
          </motion.div>

          <motion.h2
            custom={0.4}
            variants={fadeIn}
            initial="hidden"
            animate="visible"
            className="mb-12 text-center font-display text-[32px] font-medium italic leading-[1.3] text-shepherd-deep"
          >
            Wherever you are,
            <br />
            someone is looking for you.
          </motion.h2>

          <div className="flex flex-col gap-3">

            <motion.button
              custom={0.6}
              variants={fadeIn}
              initial="hidden"
              animate="visible"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleMemberDoor}
              className="group flex items-center gap-5 rounded-[20px] border-[1.5px] border-shepherd-linen bg-shepherd-cream px-7 py-6 text-left transition-all duration-200 hover:border-shepherd-gold/40 hover:shadow-[var(--shadow-card)] cursor-pointer"
            >
              <div className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-full border border-shepherd-gold/25 bg-shepherd-gold-g text-shepherd-gold">
                <CandleIconSmall />
              </div>

              <div className="flex-1 min-w-0">
                <h3 className="font-display text-lg font-medium text-shepherd-deep">
                  I&rsquo;m looking for community
                </h3>
                <p className="mt-1 font-body text-[13px] italic text-shepherd-brown">
                  Explore Shepherd
                </p>
              </div>

              <svg viewBox="0 0 16 16" fill="none" className="w-[18px] h-[18px] shrink-0 text-shepherd-dust transition-all duration-200 group-hover:text-shepherd-gold group-hover:translate-x-[3px]">
                <path d="M6 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </motion.button>

            <motion.p
              custom={0.7}
              variants={fadeIn}
              initial="hidden"
              animate="visible"
              className="text-center"
            >
              <button
                onClick={() => navigate('/sanctuary')}
                className="font-body text-xs italic text-shepherd-brown hover:text-shepherd-gold-d transition-colors cursor-pointer"
              >
                No account? Enter Sanctuary Mode &rarr;
              </button>
            </motion.p>

            <motion.button
              custom={0.8}
              variants={fadeIn}
              initial="hidden"
              animate="visible"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleChurchDoor}
              className="group flex items-center gap-5 rounded-[20px] border-[1.5px] border-shepherd-linen bg-shepherd-cream px-7 py-6 text-left transition-all duration-200 hover:border-shepherd-gold/40 hover:shadow-[var(--shadow-card)] cursor-pointer"
            >
              <div className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-full border border-shepherd-linen bg-shepherd-stone text-shepherd-bark">
                <ArchSVG className="w-[22px] h-[22px]" />
              </div>

              <div className="flex-1 min-w-0">
                <h3 className="font-display text-lg font-medium text-shepherd-deep">
                  I represent a church
                </h3>
                <p className="mt-1 font-body text-[13px] italic text-shepherd-brown">
                  Set up your church
                </p>
              </div>

              <svg viewBox="0 0 16 16" fill="none" className="w-[18px] h-[18px] shrink-0 text-shepherd-dust transition-all duration-200 group-hover:text-shepherd-gold group-hover:translate-x-[3px]">
                <path d="M6 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </motion.button>

            <motion.p
              custom={0.9}
              variants={fadeIn}
              initial="hidden"
              animate="visible"
              className="text-center"
            >
              <button
                onClick={handleChurchDoor}
                className="font-body text-xs italic text-shepherd-brown hover:text-shepherd-gold-d transition-colors cursor-pointer"
              >
                Register your church &rarr;
              </button>
            </motion.p>

          </div>
        </div>
      </div>
    </div>
  )
}
