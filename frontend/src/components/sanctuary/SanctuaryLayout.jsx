import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'

export function SanctuaryLayout({ children, showBack = true, showExit = true }) {
  const navigate = useNavigate()

  return (
    <div className="sanctuary-grain relative min-h-screen overflow-hidden" style={{ background: '#0D0906' }}>
      {/* Candlelight ambient glow */}
      <div
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background: 'radial-gradient(ellipse at 50% 40%, rgba(212,168,83,0.06) 0%, transparent 70%)',
          animation: 'candleGlow 4s ease-in-out infinite',
        }}
      />

      {/* Navigation controls */}
      {showBack && (
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="fixed left-5 top-5 z-40 font-ui text-sm transition-opacity hover:opacity-60"
          style={{ color: '#A67C68', opacity: 0.5 }}
          aria-label="Go back"
        >
          ←
        </button>
      )}

      {showExit && (
        <button
          type="button"
          onClick={() => navigate('/sanctuary/exit')}
          className="fixed right-5 top-5 z-40 font-ui text-lg transition-opacity hover:opacity-60"
          style={{ color: '#A67C68', opacity: 0.5 }}
          aria-label="Exit sanctuary"
        >
          ×
        </button>
      )}

      {/* Page content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={typeof window !== 'undefined' ? window.location.pathname : ''}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
          className="relative z-10"
        >
          {children}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
