import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/stores/authStore'

const STEP_NAMES = [
  'Welcome',
  'Your church',
  'Where you are',
  'When you gather',
  'Your story',
  'Your first flock',
  'Invite a shepherd',
  'Invite your community',
]

function FlameIcon() {
  return (
    <svg viewBox="0 0 24 32" fill="none" className="w-5 h-5 text-shepherd-gold" style={{ animation: 'candleFlicker 3s ease-in-out infinite' }}>
      <path d="M12 2C8 8 4 12 4 18a8 8 0 0016 0c0-6-4-10-8-16z" stroke="currentColor" strokeWidth="1.5" fill="currentColor" fillOpacity="0.15" />
    </svg>
  )
}

export default function OnboardingLayout({ currentStep, children }) {
  const navigate = useNavigate()
  const signOut = useAuthStore(s => s.signOut)

  const handleSaveLater = async () => {
    await signOut()
    navigate('/church/signin', { replace: true })
  }

  return (
    <div className="min-h-screen bg-shepherd-cream">
      <div className="grain-overlay pointer-events-none fixed inset-0 z-0" />

      {/* Top bar */}
      <header className="relative z-10 flex items-center justify-between px-6 py-4 max-w-[680px] mx-auto">
        {/* Left — brand */}
        <div className="flex items-center gap-2">
          <FlameIcon />
          <span className="font-display text-[14px] font-medium text-shepherd-deep">Shepherd</span>
        </div>

        {/* Center — step dots (hidden on smallest screens) */}
        <div className="hidden sm:flex flex-col items-center gap-1.5">
          <div className="flex items-center gap-2">
            {Array.from({ length: 8 }).map((_, i) => {
              const stepNum = i + 1
              const isActive = stepNum === currentStep
              const isCompleted = stepNum < currentStep

              return (
                <div
                  key={i}
                  className={[
                    'rounded-full transition-all duration-300',
                    isActive ? 'w-2.5 h-2.5 bg-shepherd-gold' :
                    isCompleted ? 'w-2 h-2 bg-shepherd-moss' :
                    'w-2 h-2 bg-shepherd-linen',
                  ].join(' ')}
                >
                  {isCompleted && (
                    <svg viewBox="0 0 8 8" className="w-full h-full">
                      <path d="M2 4l1.5 1.5L6 3" stroke="white" strokeWidth="1.2" fill="none" strokeLinecap="round" />
                    </svg>
                  )}
                </div>
              )
            })}
          </div>
          <p className="font-ui text-[11px] font-light text-shepherd-dust">
            Step {currentStep} of 8 — {STEP_NAMES[currentStep - 1]}
          </p>
        </div>

        {/* Right — save and continue later */}
        <button
          onClick={handleSaveLater}
          className="font-ui text-[12px] text-shepherd-dust hover:text-shepherd-brown transition-colors cursor-pointer"
        >
          Save and continue later →
        </button>
      </header>

      {/* Mobile step indicator */}
      <div className="sm:hidden flex flex-col items-center gap-1.5 pb-4">
        <div className="flex items-center gap-2">
          {Array.from({ length: 8 }).map((_, i) => {
            const stepNum = i + 1
            const isActive = stepNum === currentStep
            const isCompleted = stepNum < currentStep
            return (
              <div
                key={i}
                className={[
                  'rounded-full transition-all duration-300',
                  isActive ? 'w-2.5 h-2.5 bg-shepherd-gold' :
                  isCompleted ? 'w-2 h-2 bg-shepherd-moss' :
                  'w-2 h-2 bg-shepherd-linen',
                ].join(' ')}
              />
            )
          })}
        </div>
        <p className="font-ui text-[11px] font-light text-shepherd-dust">
          Step {currentStep} of 8 — {STEP_NAMES[currentStep - 1]}
        </p>
      </div>

      {/* Main content area */}
      <main className="relative z-10 max-w-[520px] mx-auto px-6 pt-16 pb-24">
        {children}
      </main>
    </div>
  )
}
