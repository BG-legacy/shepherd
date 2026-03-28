import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { SanctuaryLayout } from '@/components/sanctuary/SanctuaryLayout'
import { TypewriterText } from '@/components/sanctuary/TypewriterText'
import { useSanctuaryStore } from '@/stores/sanctuaryStore'

const SAMPLE_SHEPHERD = {
  name: 'Marcus',
  initial: 'M',
  available: true,
  bio: "I moved to Atlanta at 24 not knowing anyone. I've been where you are — looking for something I couldn't name. I'm not here to have answers. Just to be someone who shows up.",
  specialty: 'Walked through church hurt',
}

const STARTER_MESSAGE =
  "Hi — I don't really know how to start this, but I'm here because something in me needed to reach out. I don't need answers right now. I think I just need to know someone's listening."

export default function ShepherdBridge() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const isCrisis = searchParams.get('crisis') === 'true'
  const shepherdMatch = useSanctuaryStore((s) => s.shepherdMatch)

  const shepherd = shepherdMatch || SAMPLE_SHEPHERD

  const [showCrisisMessage, setShowCrisisMessage] = useState(isCrisis)
  const [showCard, setShowCard] = useState(!isCrisis)
  const [showComposer, setShowComposer] = useState(false)
  const [composerMessage, setComposerMessage] = useState('')
  const [typewriterDone, setTypewriterDone] = useState(false)
  const [sent, setSent] = useState(false)

  useEffect(() => {
    if (isCrisis) {
      const timer = setTimeout(() => {
        setShowCrisisMessage(false)
        setShowCard(true)
      }, 2500)
      return () => clearTimeout(timer)
    }
  }, [isCrisis])

  const handleSendHello = () => {
    setShowComposer(true)
    setComposerMessage(STARTER_MESSAGE)
  }

  const handleSendMessage = () => {
    if (!composerMessage.trim()) return
    setSent(true)
    setShowComposer(false)
    setTimeout(() => navigate('/sanctuary/listen'), 2000)
  }

  return (
    <SanctuaryLayout>
      <div className="flex min-h-screen items-center justify-center px-6 py-12">
        <div className="w-full" style={{ maxWidth: 360 }}>

          {/* Crisis intro */}
          <AnimatePresence>
            {showCrisisMessage && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5 }}
                className="text-center"
              >
                <p className="font-body text-base italic" style={{ color: '#C4A090', lineHeight: 1.8 }}>
                  You reached out. That took courage.
                  <br />
                  Someone who cares is on their way to you.
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Sent confirmation */}
          <AnimatePresence>
            {sent && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center"
              >
                <p className="font-body text-sm italic" style={{ color: '#D4A853', lineHeight: 1.7 }}>
                  Your hello is on its way to {shepherd.name}. They'll respond when they're available.
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Shepherd card */}
          <AnimatePresence>
            {showCard && !sent && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="shepherd-match-card rounded-3xl p-8"
                style={{
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid rgba(212,168,83,0.15)',
                }}
              >
                {/* Avatar */}
                <div className="flex flex-col items-center">
                  <div
                    className="flex h-[72px] w-[72px] items-center justify-center rounded-full"
                    style={{ background: 'linear-gradient(135deg, #D4A853, #3D2314)' }}
                  >
                    <span className="font-display text-[28px] font-bold" style={{ color: '#1A0F08' }}>
                      {shepherd.initial || shepherd.name[0]}
                    </span>
                  </div>

                  {/* Availability */}
                  <div
                    className="mt-3 rounded-full px-[10px] py-[3px] font-ui text-[10px] font-light"
                    style={{
                      background: 'rgba(74,103,65,0.15)',
                      border: '1px solid rgba(74,103,65,0.25)',
                      color: '#6B9462',
                    }}
                  >
                    {shepherd.available ? 'Available now' : 'Usually responds within a day'}
                  </div>
                </div>

                <div className="h-5" />

                {/* Name */}
                <h2
                  className="text-center font-display text-xl"
                  style={{ color: '#F5E6C0', fontWeight: 500 }}
                >
                  {shepherd.name}
                </h2>
                <p
                  className="mt-1 text-center font-body text-xs italic"
                  style={{ color: '#A67C68' }}
                >
                  Matched to your path
                </p>

                <div className="h-6" />

                {/* Divider */}
                <div className="mx-auto" style={{ width: '80%', height: 1, background: 'rgba(212,168,83,0.12)' }} />

                <div className="h-6" />

                {/* Bio */}
                <p
                  className="text-center font-body text-sm"
                  style={{ color: '#C4A090', lineHeight: 1.8 }}
                >
                  {shepherd.bio}
                </p>

                {/* Specialty tag */}
                {shepherd.specialty && (
                  <div className="mt-3 flex justify-center">
                    <span
                      className="rounded-full px-[14px] py-1 font-ui text-[11px] font-light"
                      style={{
                        background: 'rgba(212,168,83,0.08)',
                        border: '1px solid rgba(212,168,83,0.15)',
                        color: '#8B6420',
                      }}
                    >
                      {shepherd.specialty}
                    </span>
                  </div>
                )}

                <div className="h-8" />

                {/* Buttons */}
                <button
                  type="button"
                  onClick={handleSendHello}
                  className="w-full rounded-[14px] px-4 py-4 transition-all duration-200"
                  style={{
                    background: 'rgba(212,168,83,0.12)',
                    border: '1px solid rgba(212,168,83,0.3)',
                  }}
                >
                  <span className="block font-ui text-[15px] font-medium" style={{ color: '#F5E6C0' }}>
                    Send {shepherd.name} a hello
                  </span>
                  <span className="mt-1 block font-body text-[11px] italic" style={{ color: '#A67C68' }}>
                    You stay anonymous until you choose otherwise.
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => navigate('/sanctuary/listen')}
                  className="mt-3 w-full rounded-[14px] px-4 py-[14px] font-ui text-sm font-light transition-all duration-200"
                  style={{
                    background: 'transparent',
                    border: '1px solid rgba(212,168,83,0.1)',
                    color: '#A67C68',
                  }}
                >
                  I'm not ready yet
                </button>

                <p
                  className="mt-4 text-center font-body text-[11px] italic"
                  style={{ color: '#A67C68' }}
                >
                  The offer doesn't expire.
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Message composer bottom sheet */}
          <AnimatePresence>
            {showComposer && (
              <motion.div
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '100%' }}
                transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                className="fixed inset-x-0 bottom-0 z-50 rounded-t-3xl px-5 pb-8 pt-6"
                style={{
                  background: '#1A0F08',
                  borderTop: '1px solid rgba(212,168,83,0.15)',
                }}
              >
                {/* Handle */}
                <div
                  className="mx-auto mb-6 h-1 w-8 rounded-full"
                  style={{ background: '#3D2314' }}
                />

                <p
                  className="mb-4 font-ui text-[11px] font-light uppercase tracking-[0.1em]"
                  style={{ color: '#A67C68' }}
                >
                  Your first message to {shepherd.name}
                </p>

                <div className="mb-4">
                  {!typewriterDone ? (
                    <div
                      className="min-h-[120px] rounded-xl p-4 font-body text-sm italic"
                      style={{
                        background: 'rgba(255,255,255,0.04)',
                        border: '1px solid rgba(212,168,83,0.15)',
                        color: '#C4A090',
                        lineHeight: 1.7,
                      }}
                    >
                      <TypewriterText
                        text={STARTER_MESSAGE}
                        onComplete={() => setTypewriterDone(true)}
                      />
                    </div>
                  ) : (
                    <textarea
                      value={composerMessage}
                      onChange={(e) => setComposerMessage(e.target.value)}
                      rows={4}
                      className="w-full resize-none rounded-xl p-4 font-body text-sm italic outline-none"
                      style={{
                        background: 'rgba(255,255,255,0.04)',
                        border: '1px solid rgba(212,168,83,0.15)',
                        color: '#C4A090',
                        lineHeight: 1.7,
                      }}
                    />
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleSendMessage}
                  disabled={!typewriterDone}
                  className="w-full rounded-[14px] py-4 font-ui text-sm font-medium transition-all duration-200"
                  style={{
                    background: '#2C1810',
                    border: '1px solid rgba(212,168,83,0.3)',
                    color: '#F5E6C0',
                    opacity: typewriterDone ? 1 : 0.5,
                  }}
                >
                  Send
                </button>

                <button
                  type="button"
                  onClick={() => setShowComposer(false)}
                  className="mt-3 w-full py-2 font-ui text-xs font-light"
                  style={{ color: '#A67C68' }}
                >
                  Cancel
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </SanctuaryLayout>
  )
}
