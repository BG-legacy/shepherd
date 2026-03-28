import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuthStore } from '@/stores/authStore'
import { useFlockStore } from '@/stores/flockStore'
import api from '@/lib/api'
import { SheepStateIndicator } from '@/components/ui/SheepStateIndicator'

const TOOLS = [
  {
    title: 'Pulse Check-ins',
    desc: 'See how your flock is feeling each week through simple emoji-based check-ins.',
    icon: '💚',
  },
  {
    title: 'Crook Alerts',
    desc: 'AI-generated alerts when a member may be struggling — with draft messages ready to send.',
    icon: '🪝',
  },
  {
    title: 'Wool Reports',
    desc: 'Weekly AI briefs summarizing your flock\'s health, trends, and suggested actions.',
    icon: '📋',
  },
  {
    title: 'Care Logging',
    desc: 'Every interaction you log strengthens the care system. No extra work — just be present.',
    icon: '✍️',
  },
]

const slideVariants = {
  enter: (direction) => ({
    x: direction > 0 ? 200 : -200,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (direction) => ({
    x: direction > 0 ? -200 : 200,
    opacity: 0,
  }),
}

export default function ShepherdOnboarding() {
  const navigate = useNavigate()
  const profile = useAuthStore(s => s.profile)
  const completeOnboarding = useAuthStore(s => s.completeOnboarding)
  const user = useAuthStore(s => s.user)

  const [step, setStep] = useState(0)
  const [direction, setDirection] = useState(1)
  const [flockMembers, setFlockMembers] = useState([])
  const [message, setMessage] = useState('')
  const [messageSent, setMessageSent] = useState(false)
  const [sending, setSending] = useState(false)
  const [toolIndex, setToolIndex] = useState(0)

  useEffect(() => {
    if (profile?.onboarding_completed_at) {
      navigate('/shepherd/flock', { replace: true })
      return
    }
    if (!profile?.covenant_accepted_at) {
      navigate('/shepherd/covenant', { replace: true })
    }
  }, [profile, navigate])

  useEffect(() => {
    if (step !== 1 || !user) return
    let cancelled = false
    const loadFlock = async () => {
      const flocks = await api.get('/api/flocks/mine')
      const firstFlock = flocks?.[0]
      const data = firstFlock?.members?.map(fm => ({
        member_id: fm.member?.id,
        profiles: { id: fm.member?.id, display_name: fm.member?.displayName, sheep_state: fm.member?.sheepState },
      })) || []

      if (!cancelled && data) {
        setFlockMembers(data.map(d => d.profiles).filter(Boolean))
      }
    }
    void loadFlock()
    return () => { cancelled = true }
  }, [step, user])

  useEffect(() => {
    if (step !== 2) return
    const interval = setInterval(() => {
      setToolIndex(prev => (prev + 1) % TOOLS.length)
    }, 3000)
    return () => clearInterval(interval)
  }, [step])

  const goNext = () => {
    setDirection(1)
    setStep(prev => prev + 1)
  }

  const handleSendMessage = async () => {
    if (!message.trim() || !flockMembers.length || !user) return
    setSending(true)

    try {
      const recipient = flockMembers[0]
      await api.post('/api/messages', {
        recipientId: recipient.id,
        content: message,
        messageType: 'TEXT',
      })

      setMessageSent(true)
    } catch (err) {
      console.error('Failed to send message:', err)
    }
    setSending(false)
  }

  const handleComplete = async () => {
    try {
      await completeOnboarding()
      navigate('/shepherd/flock', { replace: true })
    } catch (err) {
      console.error('Failed to complete onboarding:', err)
    }
  }

  const screens = [
    // Screen 0: Covenant confirmed
    <div key="covenant" className="flex flex-col items-center text-center">
      <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-moss/15 ring-1 ring-moss/30">
        <svg viewBox="0 0 24 24" fill="none" className="w-8 h-8 text-moss">
          <path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <h2 className="font-display text-2xl font-semibold text-gold-warm">Covenant Accepted</h2>
      <p className="mt-3 font-body text-sm text-s-pale/60 max-w-xs">
        You&rsquo;ve made a commitment to care. Let&rsquo;s get you ready to shepherd.
      </p>
      <button
        onClick={goNext}
        className="mt-8 rounded-full bg-gold-warm px-8 py-3 font-ui text-sm font-semibold text-brown-deep hover:bg-gold-mid transition-colors cursor-pointer"
      >
        Meet your flock
      </button>
    </div>,

    // Screen 1: Meet your flock
    <div key="flock" className="w-full max-w-sm">
      <h2 className="font-display text-2xl font-semibold text-gold-warm text-center mb-2">
        Meet your flock
      </h2>
      <p className="font-body text-sm text-s-pale/60 text-center mb-6">
        These are the people entrusted to your care.
      </p>

      {flockMembers.length > 0 ? (
        <div className="space-y-3 max-h-[40vh] overflow-y-auto">
          {flockMembers.map((member, i) => (
            <motion.div
              key={member.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              className="flex items-center gap-4 rounded-2xl border border-s-gold/10 bg-s-mid/60 px-5 py-4"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gold-warm/10 font-ui text-sm font-semibold text-gold-warm">
                {member.display_name?.[0]?.toUpperCase() || '?'}
              </div>
              <div className="flex-1">
                <p className="font-ui text-sm font-medium text-gold-light">{member.display_name}</p>
              </div>
              <SheepStateIndicator state={member.sheep_state} size="sm" />
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-s-gold/10 bg-s-mid/40 p-8 text-center">
          <p className="font-ui text-sm text-s-pale/50">
            Your flock will be assigned soon. Check back after your admin sets up assignments.
          </p>
        </div>
      )}

      <button
        onClick={goNext}
        className="mt-6 w-full rounded-full bg-gold-warm py-3 font-ui text-sm font-semibold text-brown-deep hover:bg-gold-mid transition-colors cursor-pointer"
      >
        Continue
      </button>
    </div>,

    // Screen 2: Tool walkthrough
    <div key="tools" className="w-full max-w-sm text-center">
      <h2 className="font-display text-2xl font-semibold text-gold-warm mb-2">
        Your tools
      </h2>
      <p className="font-body text-sm text-s-pale/60 mb-8">
        Everything you need to shepherd well.
      </p>

      <AnimatePresence mode="wait">
        <motion.div
          key={toolIndex}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
          className="rounded-2xl border border-s-gold/15 bg-s-mid/60 p-8"
        >
          <span className="text-4xl">{TOOLS[toolIndex].icon}</span>
          <h3 className="mt-4 font-display text-lg font-semibold text-gold-warm">
            {TOOLS[toolIndex].title}
          </h3>
          <p className="mt-2 font-body text-sm text-s-pale/60">
            {TOOLS[toolIndex].desc}
          </p>
        </motion.div>
      </AnimatePresence>

      <div className="mt-4 flex justify-center gap-2">
        {TOOLS.map((_, i) => (
          <button
            key={i}
            onClick={() => setToolIndex(i)}
            className={`h-2 w-2 rounded-full transition-all cursor-pointer ${
              i === toolIndex ? 'bg-gold-warm w-6' : 'bg-s-pale/20'
            }`}
          />
        ))}
      </div>

      <button
        onClick={goNext}
        className="mt-8 w-full rounded-full bg-gold-warm py-3 font-ui text-sm font-semibold text-brown-deep hover:bg-gold-mid transition-colors cursor-pointer"
      >
        One last thing
      </button>
      <button
        onClick={goNext}
        className="mt-2 font-ui text-xs text-s-pale/40 underline underline-offset-2 hover:text-s-pale/60 cursor-pointer"
      >
        Skip walkthrough
      </button>
    </div>,

    // Screen 3: Send first message
    <div key="message" className="w-full max-w-sm">
      <h2 className="font-display text-2xl font-semibold text-gold-warm text-center mb-2">
        Send your first message
      </h2>
      <p className="font-body text-sm text-s-pale/60 text-center mb-6">
        {messageSent
          ? 'Your message has been sent!'
          : flockMembers.length > 0
            ? `Say hello to ${flockMembers[0]?.display_name || 'your first flock member'}.`
            : 'Write a sample message to practice.'}
      </p>

      {!messageSent ? (
        <>
          <div className="rounded-2xl border border-s-gold/15 bg-s-mid/60 p-5">
            {flockMembers[0] && (
              <div className="flex items-center gap-3 mb-4 pb-4 border-b border-s-gold/10">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gold-warm/10 font-ui text-xs font-semibold text-gold-warm">
                  {flockMembers[0].display_name?.[0]?.toUpperCase() || '?'}
                </div>
                <p className="font-ui text-sm font-medium text-gold-light">{flockMembers[0].display_name}</p>
              </div>
            )}
            <textarea
              value={message}
              onChange={e => setMessage(e.target.value)}
              placeholder="Write a warm hello..."
              rows={4}
              className="w-full bg-transparent font-body text-sm text-s-pale/80 placeholder:text-s-pale/25 resize-none focus:outline-none"
            />
          </div>

          <button
            onClick={handleSendMessage}
            disabled={!message.trim() || sending}
            className={`mt-4 w-full rounded-full py-3 font-ui text-sm font-semibold transition-all cursor-pointer ${
              message.trim()
                ? 'bg-gold-warm text-brown-deep hover:bg-gold-mid'
                : 'bg-s-mid text-s-pale/30 cursor-not-allowed'
            }`}
          >
            {sending ? 'Sending...' : 'Send message'}
          </button>
        </>
      ) : (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center gap-4"
        >
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-moss/15 ring-1 ring-moss/30">
            <svg viewBox="0 0 24 24" fill="none" className="w-8 h-8 text-moss">
              <path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <p className="font-body text-sm text-s-pale/70 text-center">
            Your first act of care. This is what shepherding looks like.
          </p>
          <button
            onClick={handleComplete}
            className="mt-4 w-full rounded-full bg-gold-warm py-3 font-ui text-sm font-semibold text-brown-deep hover:bg-gold-mid transition-colors cursor-pointer"
          >
            Enter your dashboard
          </button>
        </motion.div>
      )}
    </div>,
  ]

  return (
    <div className="min-h-screen bg-gradient-to-b from-s-void via-s-deep to-s-dark">
      <div className="sanctuary-grain" />

      <div className="relative z-10 flex min-h-screen items-center justify-center px-4 py-8">
        <div className="w-full max-w-sm">
          {/* Progress dots */}
          <div className="mb-8 flex justify-center gap-2">
            {[0, 1, 2, 3].map(i => (
              <div
                key={i}
                className={`h-1.5 rounded-full transition-all duration-500 ${
                  i === step ? 'w-8 bg-gold-warm' : i < step ? 'w-1.5 bg-gold-warm/50' : 'w-1.5 bg-s-pale/15'
                }`}
              />
            ))}
          </div>

          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={step}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="flex justify-center"
            >
              {screens[step]}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
