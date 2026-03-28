import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { SanctuaryLayout } from '@/components/sanctuary/SanctuaryLayout'
import { CandleSVG } from '@/components/sanctuary/CandleSVG'
import { useSanctuaryStore } from '@/stores/sanctuaryStore'

export default function Exit() {
  const navigate = useNavigate()
  const clearSession = useSanctuaryStore((s) => s.clearSession)

  const [confirmDelete, setConfirmDelete] = useState(false)
  const [deleted, setDeleted] = useState(false)

  useEffect(() => {
    if (deleted) {
      const timer = setTimeout(() => {
        navigate('/sanctuary', { replace: true })
      }, 2000)
      return () => clearTimeout(timer)
    }
  }, [deleted, navigate])

  const handleDelete = () => {
    clearSession()
    try {
      localStorage.removeItem('sanctuary-session')
    } catch {
      // May not be available
    }
    setDeleted(true)
  }

  return (
    <SanctuaryLayout showBack={!deleted} showExit={false}>
      <div className="flex min-h-screen items-center justify-center px-6 py-12">
        <div className="w-full text-center" style={{ maxWidth: 340 }}>

          {/* Dimming candle */}
          <div className="flex justify-center">
            <CandleSVG size={50} dimming={!deleted} />
          </div>

          <div className="h-8" />

          <AnimatePresence mode="wait">
            {deleted ? (
              <motion.p
                key="deleted"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
                className="font-body text-base italic"
                style={{ color: '#D4A853' }}
              >
                All gone. Like it never happened.
              </motion.p>
            ) : (
              <motion.div key="options" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
                <h1
                  className="font-display text-xl"
                  style={{ color: '#F5E6C0', fontWeight: 500 }}
                >
                  Leaving so soon?
                </h1>

                <p
                  className="mt-4 font-body text-sm italic"
                  style={{ color: '#C4A090', lineHeight: 1.8 }}
                >
                  That's completely okay. The door stays open. You can come back whenever you're
                  ready — and we won't remember you were here.
                </p>

                <div className="h-8" />

                {/* Option 1: Keep session */}
                <button
                  type="button"
                  onClick={() => navigate('/')}
                  className="w-full rounded-[14px] px-5 py-4 text-left transition-all duration-200"
                  style={{
                    background: 'rgba(212,168,83,0.08)',
                    border: '1px solid rgba(212,168,83,0.2)',
                  }}
                >
                  <span className="block font-ui text-sm font-medium" style={{ color: '#F5E6C0' }}>
                    I'll come back
                  </span>
                  <span className="mt-1 block font-body text-[11px] italic" style={{ color: '#A67C68' }}>
                    Your conversation waits for you (30 days)
                  </span>
                </button>

                {/* Option 2: Delete everything */}
                <AnimatePresence mode="wait">
                  {confirmDelete ? (
                    <motion.div
                      key="confirm"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="mt-3 w-full rounded-[14px] px-5 py-4"
                      style={{ border: '1px solid rgba(196,98,45,0.3)' }}
                    >
                      <p className="mb-3 font-ui text-[13px]" style={{ color: '#C4A090' }}>
                        Are you sure?
                      </p>
                      <div className="flex gap-3">
                        <button
                          type="button"
                          onClick={handleDelete}
                          className="rounded-full px-4 py-2 font-ui text-xs font-medium transition-all duration-200"
                          style={{
                            background: 'rgba(196,98,45,0.15)',
                            border: '1px solid rgba(196,98,45,0.3)',
                            color: '#C4622D',
                          }}
                        >
                          Yes, delete all
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDelete(false)}
                          className="rounded-full px-4 py-2 font-ui text-xs font-light"
                          style={{ color: '#A67C68' }}
                        >
                          Cancel
                        </button>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.button
                      key="delete-button"
                      initial={{ opacity: 1 }}
                      type="button"
                      onClick={() => setConfirmDelete(true)}
                      className="mt-3 w-full rounded-[14px] px-5 py-4 text-left transition-all duration-200"
                      style={{
                        background: 'transparent',
                        border: '1px solid rgba(196,98,45,0.2)',
                      }}
                    >
                      <span className="block font-ui text-sm font-medium" style={{ color: '#C4A090' }}>
                        Delete everything
                      </span>
                      <span className="mt-1 block font-body text-[11px] italic" style={{ color: '#A67C68' }}>
                        All messages, your name, your path — gone.
                      </span>
                    </motion.button>
                  )}
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </SanctuaryLayout>
  )
}
