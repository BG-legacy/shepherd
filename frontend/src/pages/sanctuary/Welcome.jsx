import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { SanctuaryLayout } from '@/components/sanctuary/SanctuaryLayout'
import { CandleSVG } from '@/components/sanctuary/CandleSVG'
import { useSanctuaryStore } from '@/stores/sanctuaryStore'

const WELCOME_LINES = [
  'Someone is already looking for you —',
  'not to fix you, not to change you.',
  "Just to make sure you don't feel alone.",
]

const EXPECT_ITEMS = [
  'Say anything. This is a judgment-free space.',
  'The AI listens first. It never preaches.',
  'A real person is available if you want one.',
]

export default function Welcome() {
  const navigate = useNavigate()
  const shepherdName = useSanctuaryStore((s) => s.shepherdName)
  const initSession = useSanctuaryStore((s) => s.initSession)

  const [showLines, setShowLines] = useState([false, false, false])
  const [transitioning, setTransitioning] = useState(false)

  useEffect(() => {
    const timers = WELCOME_LINES.map((_, i) =>
      setTimeout(() => {
        setShowLines((prev) => {
          const next = [...prev]
          next[i] = true
          return next
        })
      }, 800 + i * 300)
    )
    return () => timers.forEach(clearTimeout)
  }, [])

  const handleEnter = () => {
    initSession()
    setTransitioning(true)
    setTimeout(() => {
      navigate('/sanctuary/listen')
    }, 600)
  }

  if (!shepherdName) {
    navigate('/sanctuary', { replace: true })
    return null
  }

  return (
    <SanctuaryLayout>
      <div
        className="flex min-h-screen items-center justify-center px-6 py-12 transition-opacity duration-[600ms]"
        style={{ opacity: transitioning ? 0 : 1 }}
      >
        <div className="w-full text-center" style={{ maxWidth: 360 }}>
          {/* Candle */}
          <div className="flex justify-center">
            <CandleSVG size={80} slow />
          </div>

          <div className="h-8" />

          {/* Welcome headline */}
          <motion.h1
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="font-display text-[28px] italic"
            style={{ color: '#D4A853', fontWeight: 500 }}
          >
            Welcome, {shepherdName}.
          </motion.h1>

          <div className="h-5" />

          {/* Poetic lines */}
          <div className="space-y-0">
            {WELCOME_LINES.map((line, i) => (
              <AnimatePresence key={i}>
                {showLines[i] && (
                  <motion.p
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4 }}
                    className="font-body text-base italic"
                    style={{ color: '#C4A090', lineHeight: 1.9 }}
                  >
                    {line}
                  </motion.p>
                )}
              </AnimatePresence>
            ))}
          </div>

          <div className="h-10" />

          {/* Divider */}
          <div className="mx-auto" style={{ width: 60, height: 1, background: 'rgba(212,168,83,0.2)' }} />

          <div className="h-8" />

          {/* What to expect */}
          <div className="mx-auto text-left" style={{ maxWidth: 300 }}>
            {EXPECT_ITEMS.map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.8 + i * 0.2, duration: 0.4 }}
                className="mb-4 flex items-start gap-3"
              >
                <div
                  className="mt-[7px] h-[6px] w-[6px] shrink-0 rounded-full"
                  style={{ background: '#D4A853', opacity: 0.6 }}
                />
                <p
                  className="font-ui text-[13px] font-light"
                  style={{ color: '#C4A090', lineHeight: 1.6 }}
                >
                  {item}
                </p>
              </motion.div>
            ))}
          </div>

          <div className="h-10" />

          {/* Enter button */}
          <motion.button
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 2.6, duration: 0.5 }}
            type="button"
            onClick={handleEnter}
            className="w-full rounded-[14px] px-8 py-[18px] text-center transition-all duration-200"
            style={{
              background: 'linear-gradient(135deg, rgba(212,168,83,0.15), rgba(212,168,83,0.08))',
              border: '1px solid rgba(212,168,83,0.35)',
            }}
          >
            <span className="block font-ui text-[15px] font-medium" style={{ color: '#F5E6C0' }}>
              Enter the Listening Room
            </span>
            <span className="mt-1 block font-body text-xs italic" style={{ color: '#A67C68' }}>
              You can leave anytime. Nothing is saved.
            </span>
          </motion.button>
        </div>
      </div>
    </SanctuaryLayout>
  )
}
