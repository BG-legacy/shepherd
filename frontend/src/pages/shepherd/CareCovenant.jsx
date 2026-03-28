import { useState, useRef, useCallback, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuthStore } from '@/stores/authStore'

const COVENANT_TEXT = `THE SHEPHERD'S CARE COVENANT

As a shepherd in this community, I accept a sacred trust — the care of souls placed in my keeping.

I WILL BE PRESENT
I commit to showing up consistently for my flock members. Not perfectly, but faithfully. I will check in weekly, even when I'm tired, even when it feels routine. Presence is the foundation of care.

I WILL LISTEN BEFORE I SPEAK
When a flock member shares their heart, I will receive their words before offering mine. I will not rush to fix, advise, or correct. Sometimes the most powerful ministry is a listening ear.

I WILL RESPOND, NOT REACT
When I receive a crook alert or see signs of struggle, I will respond with gentleness and patience. I will not panic, judge, or distance myself. Every person deserves a measured, caring response.

I WILL STEWARD WHAT I'M GIVEN
The information shared with me — pulses, conversations, struggles — is entrusted to me. I will honor that trust with discretion and wisdom. What is shared in care stays in care.

I WILL NOT CARRY THIS ALONE
I recognize my limits. When a situation exceeds my capacity, I will escalate to my lead shepherd or pastor without shame. Asking for help is not failure — it is faithfulness.

I WILL CARE FOR MYSELF
I cannot pour from an empty vessel. I commit to monitoring my own wellbeing, accepting rest, and speaking honestly when I need support. My own health enables the health of my flock.

I WILL DISTRIBUTE CARE EVENLY
I will resist the pull of favorites and comfort. Every member of my flock deserves attention — the quiet ones, the difficult ones, the ones who never ask. I will use the tools given to me to ensure no one is neglected.

I WILL FOLLOW THE RHYTHM
I will engage with the weekly care cycle: reviewing pulse check-ins, reading wool reports, responding to crook alerts, and logging my care actions. Consistency builds trust.

This is not a contract. It is a commitment — freely made, renewed each week, and held in the grace that no shepherd is perfect.

I commit to this.`

export default function CareCovenant() {
  const navigate = useNavigate()
  const acceptCovenant = useAuthStore(s => s.acceptCovenant)
  const profile = useAuthStore(s => s.profile)

  const scrollRef = useRef(null)
  const [hasScrolledToBottom, setHasScrolledToBottom] = useState(false)
  const [accepting, setAccepting] = useState(false)

  useEffect(() => {
    if (profile?.covenant_accepted_at) {
      navigate('/shepherd/onboarding', { replace: true })
    }
  }, [profile, navigate])

  const handleScroll = useCallback(() => {
    const el = scrollRef.current
    if (!el) return
    const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 40
    if (atBottom && !hasScrolledToBottom) {
      setHasScrolledToBottom(true)
    }
  }, [hasScrolledToBottom])

  const handleAccept = async () => {
    setAccepting(true)
    try {
      await acceptCovenant()
      navigate('/shepherd/onboarding')
    } catch (err) {
      console.error('Covenant acceptance failed:', err)
    }
    setAccepting(false)
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-s-void via-s-deep to-s-dark">
      <div className="sanctuary-grain" />

      <div className="relative z-10 flex min-h-screen flex-col items-center justify-center px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="w-full max-w-lg"
        >
          <div className="mb-6 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-s-gold/10 ring-1 ring-s-gold/30">
              <svg viewBox="0 0 24 24" fill="none" className="w-7 h-7 text-gold-warm">
                <path d="M12 2C8 2 5 6 5 10c0 3 1.5 6 4 7.5L12 20l3-2.5C17.5 16 19 13 19 10c0-4-3-8-7-8z" stroke="currentColor" strokeWidth="1.5" fill="currentColor" fillOpacity="0.15" />
                <path d="M12 7v5M10 12c0 1.5 1 2.5 2 2.5s2-1 2-2.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
              </svg>
            </div>
            <h1 className="font-display text-2xl font-semibold text-gold-warm">
              Care Covenant
            </h1>
            <p className="mt-2 font-body text-sm text-s-pale/60">
              Read the covenant fully before accepting.
            </p>
          </div>

          <div
            ref={scrollRef}
            onScroll={handleScroll}
            className="max-h-[55vh] overflow-y-auto rounded-2xl border border-s-gold/15 bg-s-dark/80 p-6 backdrop-blur-sm scrollbar-thin"
          >
            <div className="whitespace-pre-line font-body text-sm leading-relaxed text-s-pale/80">
              {COVENANT_TEXT}
            </div>
          </div>

          <div className="mt-6 flex flex-col items-center gap-3">
            {!hasScrolledToBottom && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="font-ui text-xs text-s-pale/40"
              >
                Scroll to the bottom to continue
              </motion.p>
            )}

            <motion.button
              onClick={handleAccept}
              disabled={!hasScrolledToBottom || accepting}
              animate={{
                opacity: hasScrolledToBottom ? 1 : 0.3,
                scale: hasScrolledToBottom ? 1 : 0.95,
              }}
              whileHover={hasScrolledToBottom ? { scale: 1.02 } : {}}
              whileTap={hasScrolledToBottom ? { scale: 0.98 } : {}}
              className={`w-full rounded-full py-3.5 font-ui text-base font-semibold transition-all duration-300 ${
                hasScrolledToBottom
                  ? 'bg-gold-warm text-brown-deep shadow-lg shadow-gold-warm/20 cursor-pointer hover:bg-gold-mid'
                  : 'bg-s-mid text-s-pale/30 cursor-not-allowed'
              }`}
            >
              {accepting ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="breathing inline-block h-2 w-2 rounded-full bg-current" />
                  Accepting...
                </span>
              ) : (
                'I commit to this.'
              )}
            </motion.button>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
