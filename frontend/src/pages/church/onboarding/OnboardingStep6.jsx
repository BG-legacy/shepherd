import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import OnboardingLayout from '@/components/church/OnboardingLayout'
import { useAuthStore } from '@/stores/authStore'
import { useOnboardingStore } from '@/stores/onboardingStore'

const FOCUS_OPTIONS = [
  'Everyone', 'Young Adults', 'Women', 'Men', 'Families',
  'Seniors', 'Youth', 'Recovery', 'New Members', 'Custom',
]

const fade = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
}

export default function OnboardingStep6() {
  const navigate = useNavigate()
  const user = useAuthStore(s => s.user)
  const profile = useAuthStore(s => s.profile)
  const updateProfile = useAuthStore(s => s.updateProfile)
  const { session, fetchSession, updateStep, saveAnswers, createFlock } = useOnboardingStore()

  const [flockName, setFlockName] = useState('')
  const [focus, setFocus] = useState('')
  const [customFocus, setCustomFocus] = useState('')
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')

  const churchName = session?.church_name || profile?.org_name || 'Your Church'

  const suggestions = [
    'General Community',
    'Everyone',
    'Main Congregation',
    `${churchName} Community`,
  ]

  useEffect(() => {
    if (user) {
      fetchSession(user.id).then(s => {
        if (s?.answers?.flock_name) setFlockName(s.answers.flock_name)
        if (s?.answers?.flock_focus) setFocus(s.answers.flock_focus)
      })
    }
  }, [user, fetchSession])

  const handleContinue = async () => {
    setSaving(true)
    setSaveError('')
    try {
      const finalFocus = focus === 'Custom' ? customFocus : focus
      const flock = await createFlock({
        org_id: profile.org_id,
        name: flockName.trim() || `${churchName} Community`,
        circle_type: finalFocus?.toLowerCase().replace(/\s+/g, '_') || 'general',
        created_by: user.id,
      })

      await updateProfile({ onboarding_step: 7 })
      await updateStep(6, {
        answers: {
          ...(session?.answers || {}),
          flock_name: flockName.trim(),
          flock_focus: finalFocus,
          first_flock_id: flock.id,
        },
      })

      navigate('/church/onboarding/step-7', { replace: true })
    } catch {
      setSaveError('Having trouble saving — try again')
      setSaving(false)
    }
  }

  const handleSkip = async () => {
    setSaving(true)
    try {
      const flock = await createFlock({
        org_id: profile.org_id,
        name: `${churchName} Community`,
        circle_type: 'general',
        created_by: user.id,
      })

      await updateProfile({ onboarding_step: 7 })
      await updateStep(6, {
        answers: {
          ...(session?.answers || {}),
          first_flock_id: flock.id,
          flock_name: `${churchName} Community`,
        },
      })
    } catch { /* continue anyway */ }
    navigate('/church/onboarding/step-7', { replace: true })
  }

  return (
    <OnboardingLayout currentStep={6}>
      <motion.div variants={fade} initial="hidden" animate="visible">
        <h1 className="font-display text-[24px] font-medium text-shepherd-deep">
          Create your first flock.
        </h1>

        {/* Explanation card */}
        <div className="mt-6 rounded-[16px] border border-shepherd-gold/25 bg-shepherd-gold-g px-6 py-5 flex gap-3">
          <svg viewBox="0 0 24 32" fill="none" className="w-4 h-4 text-shepherd-gold shrink-0 mt-0.5">
            <path d="M12 2C8 8 4 12 4 18a8 8 0 0016 0c0-6-4-10-8-16z" stroke="currentColor" strokeWidth="1.5" fill="currentColor" fillOpacity="0.15" />
          </svg>
          <p className="font-body text-[14px] italic text-shepherd-brown leading-relaxed">
            A flock is a small group of members assigned
            to one shepherd. Most churches start with
            one flock for everyone and add more as they grow.
          </p>
        </div>

        {/* Flock name */}
        <div className="mt-6">
          <label className="block font-ui text-[11px] font-medium uppercase tracking-wider text-shepherd-dust mb-2">
            Flock name
          </label>
          <input
            type="text"
            value={flockName}
            onChange={e => setFlockName(e.target.value)}
            placeholder="Give your flock a name"
            className="w-full rounded-[14px] border-[1.5px] border-shepherd-linen bg-shepherd-mist px-5 py-[18px] font-body text-[18px] text-shepherd-deep placeholder:italic placeholder:text-shepherd-dust outline-none transition-colors focus:border-shepherd-gold/50"
          />

          {/* Suggestions */}
          {!flockName && (
            <div className="mt-2 flex flex-wrap gap-2">
              {suggestions.map(s => (
                <button
                  key={s}
                  onClick={() => setFlockName(s)}
                  className="rounded-[100px] border border-shepherd-linen px-3 py-1.5 font-ui text-[12px] text-shepherd-brown hover:border-shepherd-gold/30 hover:bg-shepherd-gold-g transition-all cursor-pointer"
                >
                  {s}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Focus area */}
        <div className="mt-5">
          <label className="block font-ui text-[11px] font-medium uppercase tracking-wider text-shepherd-dust mb-2">
            What is this flock for? (optional)
          </label>
          <div className="flex flex-wrap gap-2">
            {FOCUS_OPTIONS.map(opt => (
              <button
                key={opt}
                onClick={() => setFocus(focus === opt ? '' : opt)}
                className={[
                  'rounded-[100px] border px-[18px] py-2.5 font-ui text-[13px] transition-all cursor-pointer',
                  focus === opt
                    ? 'border-shepherd-gold bg-shepherd-gold-g text-shepherd-gold-d font-medium'
                    : 'border-shepherd-linen text-shepherd-brown hover:border-shepherd-gold/30',
                ].join(' ')}
              >
                {opt}
              </button>
            ))}
          </div>

          <AnimatePresence>
            {focus === 'Custom' && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <input
                  type="text"
                  value={customFocus}
                  onChange={e => setCustomFocus(e.target.value)}
                  placeholder="Describe the focus…"
                  className="mt-3 w-full rounded-[14px] border-[1.5px] border-shepherd-linen bg-shepherd-mist px-5 py-3 font-ui text-[14px] text-shepherd-deep placeholder:text-shepherd-dust outline-none focus:border-shepherd-gold/50"
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {saveError && (
          <p className="mt-4 font-body text-[13px] italic text-shepherd-ember text-center">{saveError}</p>
        )}

        <button
          onClick={handleContinue}
          disabled={saving}
          className="mt-10 w-full rounded-[16px] bg-shepherd-gold px-6 py-4 font-display text-[17px] font-medium text-shepherd-deep transition-all hover:bg-shepherd-gold-d active:scale-[0.98] disabled:opacity-60 cursor-pointer"
        >
          {saving ? 'Creating flock…' : 'Continue →'}
        </button>

        <button
          onClick={handleSkip}
          className="mt-4 w-full text-center font-ui text-[13px] text-shepherd-dust hover:text-shepherd-brown transition-colors cursor-pointer"
        >
          Skip — I&rsquo;ll set up flocks later →
        </button>
      </motion.div>
    </OnboardingLayout>
  )
}
