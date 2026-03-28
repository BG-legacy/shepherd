import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import OnboardingLayout from '@/components/church/OnboardingLayout'
import { useAuthStore } from '@/stores/authStore'
import { useOnboardingStore } from '@/stores/onboardingStore'
import api from '@/lib/api'

const STANCE_QUESTIONS = [
  {
    key: 'women_in_leadership',
    label: 'Women in leadership?',
    options: [
      { value: 'yes', label: 'Yes' },
      { value: 'no', label: 'No' },
      { value: 'varies', label: 'Varies by role' },
      { value: 'prefer_not_to_say', label: 'Prefer not to say' },
    ],
  },
  {
    key: 'lgbtq_affirming',
    label: 'LGBTQ+ affirming?',
    options: [
      { value: 'yes', label: 'Yes' },
      { value: 'no', label: 'No' },
      { value: 'affirming_with_nuance', label: 'Affirming with nuance' },
      { value: 'prefer_not_to_say', label: 'Prefer not to say' },
    ],
  },
  {
    key: 'worship_style',
    label: 'Primary worship style?',
    options: [
      { value: 'traditional', label: 'Traditional' },
      { value: 'contemporary', label: 'Contemporary' },
      { value: 'blended', label: 'Blended' },
      { value: 'liturgical', label: 'Liturgical' },
    ],
  },
]

function wordCount(text) {
  return text.trim().split(/\s+/).filter(Boolean).length
}

const fade = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
}

export default function OnboardingStep5() {
  const navigate = useNavigate()
  const user = useAuthStore(s => s.user)
  const profile = useAuthStore(s => s.profile)
  const updateProfile = useAuthStore(s => s.updateProfile)
  const { session, fetchSession, updateStep, saveAnswers } = useOnboardingStore()

  const [bio, setBio] = useState('')
  const [stances, setStances] = useState({})
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const debounceRef = useRef(null)

  const churchName = session?.church_name || profile?.org_name || 'your church'

  useEffect(() => {
    if (user) {
      fetchSession(user.id).then(s => {
        if (s?.answers?.bio) setBio(s.answers.bio)
        if (s?.answers?.stances) setStances(s.answers.stances)
      })
    }
  }, [user, fetchSession])

  // Autosave
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      saveAnswers({ bio, stances })
    }, 800)
    return () => clearTimeout(debounceRef.current)
  }, [bio, stances, saveAnswers])

  const handleStance = (key, value) => {
    setStances(prev => ({ ...prev, [key]: prev[key] === value ? null : value }))
  }

  const handleContinue = async () => {
    setSaving(true)
    setSaveError('')
    try {
      await api.patch('/api/church/organization', {
        bio: bio.trim() || null,
        womenInLeadership: stances.women_in_leadership || null,
        lgbtqAffirming: stances.lgbtq_affirming || null,
        worshipStyle: stances.worship_style || null,
      })
    } catch { /* no auth — skip db write, continue */ }
    try {
      await updateProfile({ onboarding_step: 6 })
      await updateStep(5, {
        answers: { ...(session?.answers || {}), bio, stances },
      })
    } catch { /* continue anyway */ }
    navigate('/church/onboarding/step-6', { replace: true })
  }

  const handleSkip = async () => {
    try {
      await updateProfile({ onboarding_step: 6 })
      await updateStep(5)
    } catch { /* continue anyway */ }
    navigate('/church/onboarding/step-6', { replace: true })
  }

  return (
    <OnboardingLayout currentStep={5}>
      <motion.div variants={fade} initial="hidden" animate="visible">
        <h1 className="font-display text-[24px] font-medium text-shepherd-deep">
          Tell people about {churchName}.
        </h1>
        <p className="mt-2 font-body text-[14px] italic text-shepherd-brown leading-relaxed">
          This is what seekers read before deciding to visit.
          <br />
          Write it like a letter — not a brochure.
        </p>

        {/* Bio textarea */}
        <div className="mt-8 relative">
          <textarea
            value={bio}
            onChange={e => {
              const text = e.target.value
              if (wordCount(text) <= 300) setBio(text)
            }}
            placeholder="We're a community that..."
            className="w-full min-h-[120px] rounded-[14px] border-[1.5px] border-shepherd-linen bg-shepherd-mist px-5 py-5 font-body text-[15px] text-shepherd-deep placeholder:italic placeholder:text-shepherd-dust outline-none transition-colors focus:border-shepherd-gold/50 resize-none leading-relaxed"
            style={{ fieldSizing: 'content' }}
          />
          <p className="absolute bottom-3 right-4 font-ui text-[11px] font-light text-shepherd-dust">
            {wordCount(bio)}/300
          </p>
        </div>

        {/* Stance questions */}
        <div className="mt-8">
          <p className="font-ui text-[12px] font-medium uppercase tracking-wider text-shepherd-dust">
            A few questions seekers always ask
          </p>
          <p className="mt-1 font-body text-[11px] italic text-shepherd-brown">
            These help the right people find you. All are optional.
          </p>

          <div className="mt-5 space-y-6">
            {STANCE_QUESTIONS.map(q => (
              <div key={q.key}>
                <p className="font-ui text-[13px] font-medium text-shepherd-bark mb-2">
                  {q.label}
                </p>
                <div className="flex flex-wrap gap-2">
                  {q.options.map(opt => (
                    <button
                      key={opt.value}
                      onClick={() => handleStance(q.key, opt.value)}
                      className={[
                        'rounded-[100px] border px-[18px] py-2.5 font-ui text-[13px] transition-all cursor-pointer',
                        stances[q.key] === opt.value
                          ? 'border-shepherd-gold bg-shepherd-gold-g text-shepherd-gold-d font-medium'
                          : 'border-shepherd-linen text-shepherd-brown hover:border-shepherd-gold/30',
                      ].join(' ')}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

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
