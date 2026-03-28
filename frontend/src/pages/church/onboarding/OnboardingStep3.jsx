import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import OnboardingLayout from '@/components/church/OnboardingLayout'
import { useAuthStore } from '@/stores/authStore'
import { useOnboardingStore } from '@/stores/onboardingStore'
import api from '@/lib/api'

const US_STATES = [
  'Alabama','Alaska','Arizona','Arkansas','California','Colorado','Connecticut','Delaware',
  'Florida','Georgia','Hawaii','Idaho','Illinois','Indiana','Iowa','Kansas','Kentucky',
  'Louisiana','Maine','Maryland','Massachusetts','Michigan','Minnesota','Mississippi',
  'Missouri','Montana','Nebraska','Nevada','New Hampshire','New Jersey','New Mexico',
  'New York','North Carolina','North Dakota','Ohio','Oklahoma','Oregon','Pennsylvania',
  'Rhode Island','South Carolina','South Dakota','Tennessee','Texas','Utah','Vermont',
  'Virginia','Washington','West Virginia','Wisconsin','Wyoming',
]

const fade = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
}

export default function OnboardingStep3() {
  const navigate = useNavigate()
  const user = useAuthStore(s => s.user)
  const profile = useAuthStore(s => s.profile)
  const updateProfile = useAuthStore(s => s.updateProfile)
  const { session, fetchSession, updateStep, saveAnswers } = useOnboardingStore()

  const [city, setCity] = useState('')
  const [state, setState] = useState('')
  const [timezone, setTimezone] = useState('')
  const [contactEmail, setContactEmail] = useState('')
  const [stateSearch, setStateSearch] = useState('')
  const [showStateDropdown, setShowStateDropdown] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const debounceRef = useRef(null)
  const stateRef = useRef(null)

  const churchName = session?.church_name || profile?.org_name || 'your church'

  useEffect(() => {
    try {
      setTimezone(Intl.DateTimeFormat().resolvedOptions().timeZone)
    } catch {
      setTimezone('America/New_York')
    }
    if (user?.email) setContactEmail(user.email)
  }, [user])

  useEffect(() => {
    if (user) {
      fetchSession(user.id).then(s => {
        if (s?.answers?.location) {
          setCity(s.answers.location.city || '')
          setState(s.answers.location.state || '')
          if (s.answers.location.state) setStateSearch(s.answers.location.state)
          if (s.answers.location.timezone) setTimezone(s.answers.location.timezone)
        }
        if (s?.answers?.contact_email) setContactEmail(s.answers.contact_email)
      })
    }
  }, [user, fetchSession])

  // Autosave
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      saveAnswers({ location: { city, state, timezone }, contact_email: contactEmail })
    }, 800)
    return () => clearTimeout(debounceRef.current)
  }, [city, state, timezone, contactEmail, saveAnswers])

  // Close state dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (stateRef.current && !stateRef.current.contains(e.target)) {
        setShowStateDropdown(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const filteredStates = US_STATES.filter(s =>
    s.toLowerCase().includes(stateSearch.toLowerCase())
  )

  const handleContinue = async () => {
    setSaving(true)
    setSaveError('')
    try {
      await api.patch('/api/church/organization', {
        city: city.trim() || null,
        state: state || null,
        timezone,
      })
    } catch { /* no auth — skip db write, continue */ }
    try {
      await updateProfile({ onboarding_step: 4 })
      await updateStep(3, {
        answers: {
          ...(session?.answers || {}),
          location: { city, state, timezone },
          contact_email: contactEmail,
        },
      })
    } catch { /* continue anyway */ }
    navigate('/church/onboarding/step-4', { replace: true })
  }

  const handleSkip = async () => {
    try {
      await updateProfile({ onboarding_step: 4 })
      await updateStep(3)
    } catch { /* continue anyway */ }
    navigate('/church/onboarding/step-4', { replace: true })
  }

  const canContinue = city.trim() && state

  return (
    <OnboardingLayout currentStep={3}>
      <motion.div variants={fade} initial="hidden" animate="visible">
        <h1 className="font-display text-[24px] font-medium text-shepherd-deep">
          Where is {churchName} located?
        </h1>

        <div className="mt-8 space-y-6">
          {/* City */}
          <div>
            <label className="block font-ui text-[11px] font-medium uppercase tracking-wider text-shepherd-dust mb-2">
              City
            </label>
            <input
              type="text"
              value={city}
              onChange={e => setCity(e.target.value)}
              placeholder="Atlanta"
              autoComplete="address-level2"
              className="w-full rounded-[14px] border-[1.5px] border-shepherd-linen bg-shepherd-mist px-5 py-[18px] font-body text-[18px] text-shepherd-deep placeholder:italic placeholder:text-shepherd-dust outline-none transition-colors focus:border-shepherd-gold/50"
            />
          </div>

          {/* State — searchable dropdown */}
          <div ref={stateRef} className="relative">
            <label className="block font-ui text-[11px] font-medium uppercase tracking-wider text-shepherd-dust mb-2">
              State
            </label>
            <input
              type="text"
              value={stateSearch}
              onChange={e => {
                setStateSearch(e.target.value)
                setShowStateDropdown(true)
                if (!e.target.value) setState('')
              }}
              onFocus={() => setShowStateDropdown(true)}
              placeholder="Search state…"
              className="w-full rounded-[14px] border-[1.5px] border-shepherd-linen bg-shepherd-mist px-5 py-[18px] font-body text-[18px] text-shepherd-deep placeholder:italic placeholder:text-shepherd-dust outline-none transition-colors focus:border-shepherd-gold/50"
            />
            <AnimatePresence>
              {showStateDropdown && filteredStates.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  className="absolute z-20 mt-1 w-full max-h-48 overflow-y-auto rounded-[14px] border border-shepherd-linen bg-white shadow-[var(--shadow-float)]"
                >
                  {filteredStates.map(s => (
                    <button
                      key={s}
                      onClick={() => {
                        setState(s)
                        setStateSearch(s)
                        setShowStateDropdown(false)
                      }}
                      className={[
                        'w-full px-5 py-3 text-left font-ui text-[14px] transition-colors cursor-pointer',
                        state === s ? 'bg-shepherd-gold-g text-shepherd-gold-d font-medium' : 'text-shepherd-bark hover:bg-shepherd-mist',
                      ].join(' ')}
                    >
                      {s}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Timezone */}
          <div>
            <label className="block font-ui text-[11px] font-medium uppercase tracking-wider text-shepherd-dust mb-2">
              Timezone
            </label>
            <select
              value={timezone}
              onChange={e => setTimezone(e.target.value)}
              className="w-full rounded-[14px] border-[1.5px] border-shepherd-linen bg-shepherd-mist px-5 py-[18px] font-body text-[16px] text-shepherd-deep outline-none transition-colors focus:border-shepherd-gold/50 cursor-pointer appearance-none"
            >
              <option value="America/New_York">Eastern (ET)</option>
              <option value="America/Chicago">Central (CT)</option>
              <option value="America/Denver">Mountain (MT)</option>
              <option value="America/Los_Angeles">Pacific (PT)</option>
              <option value="America/Anchorage">Alaska (AKT)</option>
              <option value="Pacific/Honolulu">Hawaii (HT)</option>
            </select>
          </div>

          {/* Contact email */}
          <div>
            <label className="block font-ui text-[11px] font-medium uppercase tracking-wider text-shepherd-dust mb-1">
              Church contact email
            </label>
            <p className="font-body text-[11px] italic text-shepherd-dust mb-2">
              For official correspondence. Different from your Google account email if you prefer.
            </p>
            <input
              type="email"
              value={contactEmail}
              onChange={e => setContactEmail(e.target.value)}
              className="w-full rounded-[14px] border-[1.5px] border-shepherd-linen bg-shepherd-mist px-5 py-[18px] font-body text-[16px] text-shepherd-deep placeholder:italic placeholder:text-shepherd-dust outline-none transition-colors focus:border-shepherd-gold/50"
            />
          </div>
        </div>

        {saveError && (
          <p className="mt-4 font-body text-[13px] italic text-shepherd-ember text-center">{saveError}</p>
        )}

        {/* Continue */}
        <button
          onClick={handleContinue}
          disabled={!canContinue || saving}
          className="mt-10 w-full rounded-[16px] bg-shepherd-gold px-6 py-4 font-display text-[17px] font-medium text-shepherd-deep transition-all hover:bg-shepherd-gold-d active:scale-[0.98] disabled:opacity-40 cursor-pointer"
        >
          {saving ? 'Saving…' : 'Continue →'}
        </button>

        <button
          onClick={handleSkip}
          className="mt-4 w-full text-center font-ui text-[13px] text-shepherd-dust hover:text-shepherd-brown transition-colors cursor-pointer"
        >
          You can add the rest later in settings →
        </button>
      </motion.div>
    </OnboardingLayout>
  )
}
