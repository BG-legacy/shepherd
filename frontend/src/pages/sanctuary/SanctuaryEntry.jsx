import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { SanctuaryLayout } from '@/components/sanctuary/SanctuaryLayout'
import { CandleSVG } from '@/components/sanctuary/CandleSVG'
import { CompassIcon, TeardropIcon, QuestionIcon } from '@/components/sanctuary/PathIcons'
import { useSanctuaryStore } from '@/stores/sanctuaryStore'

const PATHS = [
  {
    id: 'exploring',
    title: "I'm exploring",
    subtitle: 'Curious, no pressure',
    Icon: CompassIcon,
  },
  {
    id: 'hurting',
    title: "I'm hurting",
    subtitle: 'Going through something hard',
    Icon: TeardropIcon,
  },
  {
    id: 'questioning',
    title: "I'm questioning",
    subtitle: 'Doubt, identity, faith, life',
    Icon: QuestionIcon,
  },
]

export default function SanctuaryEntry() {
  const navigate = useNavigate()
  const setEntryPath = useSanctuaryStore((s) => s.setEntryPath)
  const [selected, setSelected] = useState(null)
  const [showContent, setShowContent] = useState(false)
  const [showHeadline, setShowHeadline] = useState(false)
  const [showSubline, setShowSubline] = useState(false)
  const [showPaths, setShowPaths] = useState(false)

  useEffect(() => {
    const t1 = setTimeout(() => setShowContent(true), 600)
    const t2 = setTimeout(() => setShowHeadline(true), 1200)
    const t3 = setTimeout(() => setShowSubline(true), 1600)
    const t4 = setTimeout(() => setShowPaths(true), 2400)
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); clearTimeout(t4) }
  }, [])

  const handleContinue = () => {
    if (!selected) return
    setEntryPath(selected)
    navigate('/sanctuary/name')
  }

  return (
    <SanctuaryLayout showBack={false}>
      <div className="flex min-h-screen flex-col items-center justify-center px-6 py-12">
        <div className="w-full" style={{ maxWidth: 420 }}>

          {/* Wordmark */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.8 }}
            className="mb-12 text-center"
          >
            <span
              className="font-display text-sm font-normal tracking-[0.15em] uppercase"
              style={{ color: '#8B6420' }}
            >
              Shepherd
            </span>
          </motion.div>

          {/* Candle */}
          <AnimatePresence>
            {showContent && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8 }}
                className="flex justify-center mb-8"
              >
                <CandleSVG size={50} />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Headline */}
          <AnimatePresence>
            {showHeadline && (
              <motion.h1
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="text-center font-display text-2xl italic"
                style={{ color: '#D4A853', fontWeight: 500 }}
              >
                Whatever brought you here
              </motion.h1>
            )}
          </AnimatePresence>

          {/* Subline */}
          <AnimatePresence>
            {showSubline && (
              <motion.p
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="mt-3 text-center font-body text-lg italic"
                style={{ color: '#C4A090' }}
              >
                you're safe.
              </motion.p>
            )}
          </AnimatePresence>

          {/* Path selection */}
          <AnimatePresence>
            {showPaths && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="mt-12"
              >
                {/* Label */}
                <p
                  className="mb-4 text-center font-ui text-[11px] font-light tracking-[0.12em] uppercase"
                  style={{ color: '#A67C68' }}
                >
                  Where are you right now?
                </p>

                {/* Cards */}
                <div className="flex flex-col gap-3">
                  {PATHS.map((path, i) => {
                    const isSelected = selected === path.id
                    return (
                      <motion.button
                        key={path.id}
                        type="button"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1, duration: 0.3 }}
                        onClick={() => setSelected(path.id)}
                        className="flex w-full items-center gap-4 rounded-[14px] p-[18px_20px] text-left transition-all duration-200"
                        style={{
                          background: isSelected
                            ? 'rgba(212,168,83,0.08)'
                            : 'rgba(255,255,255,0.03)',
                          border: `1px solid ${
                            isSelected
                              ? '#D4A853'
                              : 'rgba(212,168,83,0.12)'
                          }`,
                          transform: isSelected ? 'scale(1.005)' : 'scale(1)',
                        }}
                      >
                        <div
                          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px]"
                          style={{
                            background: isSelected
                              ? 'rgba(212,168,83,0.15)'
                              : 'rgba(212,168,83,0.08)',
                            border: '1px solid rgba(212,168,83,0.15)',
                          }}
                        >
                          <path.Icon size={22} />
                        </div>
                        <div>
                          <p
                            className="font-ui text-[15px] font-medium"
                            style={{ color: isSelected ? '#D4A853' : '#F5E6C0' }}
                          >
                            {path.title}
                          </p>
                          <p className="font-body text-xs italic" style={{ color: '#A67C68' }}>
                            {path.subtitle}
                          </p>
                        </div>
                      </motion.button>
                    )
                  })}
                </div>

                {/* Continue button */}
                <AnimatePresence>
                  {selected && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="mt-6"
                    >
                      <button
                        type="button"
                        onClick={handleContinue}
                        className="w-full rounded-full py-[14px] px-7 font-ui text-sm font-medium transition-all duration-200 hover:border-[rgba(212,168,83,0.5)]"
                        style={{
                          background: '#2C1810',
                          border: '1px solid rgba(212,168,83,0.3)',
                          color: '#F5E6C0',
                        }}
                      >
                        Continue anonymously →
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Privacy footer */}
                <div className="mt-10 text-center">
                  {['No account required.', 'No data stored after you leave.', 'You are invisible to everyone.'].map(
                    (line) => (
                      <p
                        key={line}
                        className="font-ui text-[11px] font-light"
                        style={{ color: '#A67C68', lineHeight: 1.8 }}
                      >
                        {line}
                      </p>
                    )
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </SanctuaryLayout>
  )
}
