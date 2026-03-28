import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import OnboardingLayout from '@/components/church/OnboardingLayout'
import { useAuthStore } from '@/stores/authStore'
import { useOnboardingStore } from '@/stores/onboardingStore'
import api from '@/lib/api'

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const HOURS = Array.from({ length: 12 }, (_, i) => i + 1)
const MINUTES = ['00', '15', '30', '45']

function emptyService() {
  return { id: crypto.randomUUID(), day: 'Sun', hour: 9, minute: '00', ampm: 'AM', type: '' }
}

const fade = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
}

export default function OnboardingStep4() {
  const navigate = useNavigate()
  const user = useAuthStore(s => s.user)
  const profile = useAuthStore(s => s.profile)
  const updateProfile = useAuthStore(s => s.updateProfile)
  const { session, fetchSession, updateStep, saveAnswers } = useOnboardingStore()

  const [services, setServices] = useState([emptyService()])
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')

  const churchName = session?.church_name || profile?.org_name || 'your church'

  useEffect(() => {
    if (user) {
      fetchSession(user.id).then(s => {
        if (s?.answers?.service_times?.length > 0) {
          setServices(s.answers.service_times.map(st => ({ ...st, id: st.id || crypto.randomUUID() })))
        }
      })
    }
  }, [user, fetchSession])

  const updateService = (id, field, value) => {
    setServices(prev => prev.map(s => s.id === id ? { ...s, [field]: value } : s))
  }

  const removeService = (id) => {
    if (services.length <= 1) return
    setServices(prev => prev.filter(s => s.id !== id))
  }

  const addService = () => {
    setServices(prev => [...prev, emptyService()])
  }

  const formatServiceTimes = () => {
    return services.map(s => ({
      day: s.day,
      time: `${s.hour}:${s.minute} ${s.ampm}`,
      type: s.type || null,
    }))
  }

  const handleContinue = async () => {
    setSaving(true)
    setSaveError('')
    try {
      await api.patch('/api/church/organization', { serviceTimes: formatServiceTimes() })
    } catch { /* no auth — skip db write, continue */ }
    try {
      await updateProfile({ onboarding_step: 5 })
      await updateStep(4, {
        answers: { ...(session?.answers || {}), service_times: services },
      })
    } catch { /* continue anyway */ }
    navigate('/church/onboarding/step-5', { replace: true })
  }

  const handleSkip = async () => {
    try {
      await updateProfile({ onboarding_step: 5 })
      await updateStep(4)
    } catch { /* continue anyway */ }
    navigate('/church/onboarding/step-5', { replace: true })
  }

  return (
    <OnboardingLayout currentStep={4}>
      <motion.div variants={fade} initial="hidden" animate="visible">
        <h1 className="font-display text-[24px] font-medium text-shepherd-deep">
          When does {churchName} gather?
        </h1>
        <p className="mt-2 font-body text-[14px] italic text-shepherd-brown">
          This helps members and visitors find you.
        </p>

        <div className="mt-8 space-y-4">
          {services.map((service, idx) => (
            <motion.div
              key={service.id}
              initial={idx > 0 ? { opacity: 0, y: 8 } : false}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-[16px] border border-shepherd-linen bg-shepherd-mist p-5 relative"
            >
              {/* Remove button */}
              {services.length > 1 && (
                <button
                  onClick={() => removeService(service.id)}
                  className="absolute top-3 right-3 font-ui text-[16px] text-shepherd-dust hover:text-shepherd-brown cursor-pointer"
                >
                  ×
                </button>
              )}

              {/* Day selector */}
              <div className="flex flex-wrap gap-1.5 mb-4">
                {DAYS.map(day => (
                  <button
                    key={day}
                    onClick={() => updateService(service.id, 'day', day)}
                    className={[
                      'rounded-[100px] border px-3 py-1.5 font-ui text-[12px] transition-all cursor-pointer',
                      service.day === day
                        ? 'border-shepherd-gold bg-shepherd-gold-g text-shepherd-gold-d font-medium'
                        : 'border-shepherd-linen text-shepherd-brown hover:border-shepherd-gold/30',
                    ].join(' ')}
                  >
                    {day}
                  </button>
                ))}
              </div>

              {/* Time selectors */}
              <div className="flex items-center gap-2 mb-3">
                <select
                  value={service.hour}
                  onChange={e => updateService(service.id, 'hour', Number(e.target.value))}
                  className="rounded-[10px] border border-shepherd-linen bg-white px-3 py-2 font-ui text-[14px] text-shepherd-deep outline-none cursor-pointer"
                >
                  {HOURS.map(h => <option key={h} value={h}>{h}</option>)}
                </select>
                <span className="text-shepherd-dust">:</span>
                <select
                  value={service.minute}
                  onChange={e => updateService(service.id, 'minute', e.target.value)}
                  className="rounded-[10px] border border-shepherd-linen bg-white px-3 py-2 font-ui text-[14px] text-shepherd-deep outline-none cursor-pointer"
                >
                  {MINUTES.map(m => <option key={m} value={m}>{m}</option>)}
                </select>
                <div className="flex rounded-[10px] border border-shepherd-linen overflow-hidden">
                  {['AM', 'PM'].map(ap => (
                    <button
                      key={ap}
                      onClick={() => updateService(service.id, 'ampm', ap)}
                      className={[
                        'px-3 py-2 font-ui text-[12px] transition-colors cursor-pointer',
                        service.ampm === ap ? 'bg-shepherd-gold-g text-shepherd-gold-d font-medium' : 'bg-white text-shepherd-brown',
                      ].join(' ')}
                    >
                      {ap}
                    </button>
                  ))}
                </div>
              </div>

              {/* Service type */}
              <input
                type="text"
                value={service.type}
                onChange={e => updateService(service.id, 'type', e.target.value)}
                placeholder="Main service, Spanish service, etc."
                className="w-full rounded-[10px] border border-shepherd-linen bg-white px-4 py-2.5 font-ui text-[13px] text-shepherd-deep placeholder:text-shepherd-dust outline-none transition-colors focus:border-shepherd-gold/50"
              />
            </motion.div>
          ))}
        </div>

        {/* Add service */}
        <button
          onClick={addService}
          className="mt-3 font-ui text-[13px] text-shepherd-gold-d hover:text-shepherd-gold transition-colors cursor-pointer"
        >
          + Add another service time
        </button>

        {saveError && (
          <p className="mt-4 font-body text-[13px] italic text-shepherd-ember text-center">{saveError}</p>
        )}

        <button
          onClick={handleContinue}
          disabled={saving}
          className="mt-10 w-full rounded-[16px] bg-shepherd-gold px-6 py-4 font-display text-[17px] font-medium text-shepherd-deep transition-all hover:bg-shepherd-gold-d active:scale-[0.98] disabled:opacity-60 cursor-pointer"
        >
          {saving ? 'Saving…' : 'Continue →'}
        </button>

        <button
          onClick={handleSkip}
          className="mt-4 w-full text-center font-ui text-[13px] text-shepherd-dust hover:text-shepherd-brown transition-colors cursor-pointer"
        >
          Skip for now →
        </button>
      </motion.div>
    </OnboardingLayout>
  )
}
