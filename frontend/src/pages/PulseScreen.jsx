import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { PulseEmoji } from '@/components/ui/PulseEmoji'
import { ShepherdButton } from '@/components/ui/Button'
import { useAuthStore } from '@/stores/authStore'
import { usePulseStore } from '@/stores/pulseStore'
import { sanitizeInput } from '@/utils/moderation'
import { getPulseStateFromEmoji, getEmojiFromState } from '@/utils/pulse'
import api from '@/lib/api'

const STATES = [
  { emoji: '😔', label: 'Struggling', sub: "It's heavy right now" },
  { emoji: '😐', label: 'Getting by', sub: 'Okay, but carrying things' },
  { emoji: '🙂', label: 'Okay', sub: 'Steady this week' },
  { emoji: '🌟', label: 'Thriving', sub: 'Something good is happening' },
]

function formatDate() {
  const now = new Date()
  const day = now.toLocaleDateString('en-US', { weekday: 'long' }).toUpperCase()
  const date = now.toLocaleDateString('en-US', { month: 'long', day: 'numeric' }).toUpperCase()
  return `${day} · ${date}`
}

export default function PulseScreen({ mockConsecutiveStruggling = 0 }) {
  const navigate = useNavigate()
  const user = useAuthStore(s => s.user)
  const hasSubmittedThisWeek = usePulseStore(s => s.hasSubmittedThisWeek)
  const currentPulse = usePulseStore(s => s.currentPulse)
  const isSubmitting = usePulseStore(s => s.isSubmitting)
  const submitPulse = usePulseStore(s => s.submitPulse)
  const checkThisWeek = usePulseStore(s => s.checkThisWeek)

  const [selectedEmoji, setSelectedEmoji] = useState(null)
  const [note, setNote] = useState('')
  const [done, setDone] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (user?.id) void checkThisWeek(user.id)
  }, [user?.id, checkThisWeek])

  const handleSubmit = async () => {
    if (!selectedEmoji) return
    setError('')
    try {
      const state = getPulseStateFromEmoji(selectedEmoji)
      const cleanNote = sanitizeInput(note)
      await submitPulse(state, cleanNote || null, null)
      setDone(true)

      if (mockConsecutiveStruggling >= 3 && user?.id) {
        // Crook alert auto-creation is handled by the backend
      }
    } catch (e) {
      setError(e?.message || 'Something went wrong. Please try again.')
    }
  }

  const previousEmoji = currentPulse?.state != null ? getEmojiFromState(currentPulse.state) : null

  return (
    <div className="min-h-screen bg-shepherd-cream">
      {/* Back arrow */}
      <div className="px-5 pt-4">
        <button
          onClick={() => navigate(-1)}
          className="font-ui text-[13px] text-shepherd-dust hover:text-shepherd-brown transition-colors cursor-pointer"
          aria-label="Go back"
        >
          <svg viewBox="0 0 16 16" fill="none" className="w-5 h-5">
            <path d="M10 4L6 8l4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>

      {/* Already submitted state */}
      {hasSubmittedThisWeek && !done ? (
        <div className="px-6 pt-12 text-center">
          <p className="font-display text-xl font-medium text-shepherd-deep">
            You&apos;ve already checked in.
          </p>
          {previousEmoji && (
            <p className="mt-6 text-4xl">{previousEmoji}</p>
          )}
          {currentPulse?.state && (
            <p className="mt-3 font-body text-[14px] italic text-shepherd-brown capitalize">
              {String(currentPulse.state).replace(/_/g, ' ')}
            </p>
          )}
          <button
            onClick={() => navigate('/home')}
            className="mt-8 font-ui text-[13px] text-shepherd-dust hover:text-shepherd-brown cursor-pointer"
          >
            Back to home &rarr;
          </button>
        </div>
      ) : !done ? (
        <>
          {/* Top section */}
          <div className="px-6 pt-8 pb-8">
            <p className="font-ui text-[12px] font-light uppercase tracking-[0.12em] text-shepherd-dust">
              {formatDate()}
            </p>

            <h1 className="mt-3 font-display text-[28px] font-medium italic leading-[1.3] text-shepherd-deep">
              How are you showing up
              <br />
              this week?
            </h1>

            <p className="mt-2 font-body text-[14px] italic text-shepherd-brown">
              Your shepherd will know. No one else.
            </p>
          </div>

          {/* Four state cards */}
          <div className="grid grid-cols-2 gap-3 px-5">
            {STATES.map((s) => (
              <PulseEmoji
                key={s.emoji}
                emoji={s.emoji}
                label={s.label}
                sub={s.sub}
                selected={selectedEmoji === s.emoji}
                onClick={() => setSelectedEmoji(s.emoji)}
              />
            ))}
          </div>

          {/* Optional note (appears after selection) */}
          <AnimatePresence>
            {selectedEmoji && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.25 }}
                className="overflow-hidden"
              >
                <div className="px-5 pt-6">
                  <p className="font-body text-[13px] italic text-shepherd-brown mb-2">
                    Want to share more? (Optional)
                  </p>
                  <textarea
                    value={note}
                    onChange={e => setNote(e.target.value)}
                    placeholder="Anything on your heart..."
                    className="w-full rounded-2xl border border-shepherd-linen bg-shepherd-mist px-4 py-3.5 font-body text-[14px] text-shepherd-deep placeholder:italic placeholder:text-shepherd-dust outline-none resize-none transition-colors focus:border-shepherd-gold/40"
                    style={{ minHeight: '72px' }}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {error && (
            <p className="mx-5 mt-3 font-ui text-[12px] text-shepherd-ember" role="alert">{error}</p>
          )}

          {/* Send button */}
          <div className="px-5 pt-6 pb-8">
            <ShepherdButton
              fullWidth
              size="lg"
              loading={isSubmitting}
              disabled={!selectedEmoji || isSubmitting}
              onClick={() => void handleSubmit()}
              className="rounded-2xl!"
            >
              Send my pulse
            </ShepherdButton>
            <p className="mt-2 text-center font-body text-[11px] italic text-shepherd-dust">
              Your shepherd receives this privately.
            </p>
          </div>
        </>
      ) : (
        /* Confirmation state */
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
          className="flex flex-col items-center justify-center px-8 pt-24"
        >
          <svg viewBox="0 0 40 40" fill="none" className="w-10 h-10 text-shepherd-moss">
            <circle cx="20" cy="20" r="18" stroke="currentColor" strokeWidth="1.5" />
            <path
              d="M12 20l6 6 10-12"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ strokeDasharray: 24, animation: 'drawCheck 400ms ease-in-out forwards' }}
            />
          </svg>

          <h2 className="mt-4 font-display text-xl font-medium text-shepherd-moss">
            Your shepherd knows.
          </h2>

          <p className="mt-2 font-body text-[14px] italic text-shepherd-brown">
            Someone is already thinking about you today.
          </p>

          <button
            onClick={() => navigate('/home')}
            className="mt-8 font-ui text-[13px] text-shepherd-dust hover:text-shepherd-brown transition-colors cursor-pointer"
          >
            Back to home &rarr;
          </button>
        </motion.div>
      )}
    </div>
  )
}
