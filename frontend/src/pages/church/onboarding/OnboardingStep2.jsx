import { useState, useEffect, useCallback, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import OnboardingLayout from '@/components/church/OnboardingLayout'
import { useAuthStore } from '@/stores/authStore'
import { useOnboardingStore } from '@/stores/onboardingStore'

const ATTENDANCE_OPTIONS = [
  { value: 'under_50', label: 'Under 50' },
  { value: '50_150', label: '50–150' },
  { value: '150_500', label: '150–500' },
  { value: '500_1500', label: '500–1,500' },
  { value: '1500_plus', label: '1,500+' },
]

const fade = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
}

export default function OnboardingStep2() {
  const navigate = useNavigate()
  const user = useAuthStore(s => s.user)
  const updateProfile = useAuthStore(s => s.updateProfile)
  const { session, fetchSession, updateStep, saveAnswers, createOrganization, isSaving, error } = useOnboardingStore()

  const [churchName, setChurchName] = useState('')
  const [attendance, setAttendance] = useState('')
  const [previewCode, setPreviewCode] = useState('')
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const debounceRef = useRef(null)

  useEffect(() => {
    if (user) {
      fetchSession(user.id).then(s => {
        if (s?.answers?.church_name) setChurchName(s.answers.church_name)
        if (s?.answers?.attendance_range) setAttendance(s.answers.attendance_range)
      })
    }
  }, [user, fetchSession])

  const generatePreviewCode = useCallback((name) => {
    if (!name || name.length < 2) return ''
    const clean = name.replace(/[^A-Z0-9]/gi, '').toUpperCase()
    const prefix = clean.slice(0, 5)
    const num = Math.floor(Math.random() * 9) + 1
    return prefix + num
  }, [])

  useEffect(() => {
    setPreviewCode(generatePreviewCode(churchName))
  }, [churchName, generatePreviewCode])

  // Autosave on keystroke (debounced)
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      if (churchName) {
        saveAnswers({ church_name: churchName, attendance_range: attendance })
      }
    }, 800)
    return () => clearTimeout(debounceRef.current)
  }, [churchName, attendance, saveAnswers])

  const handleContinue = async () => {
    if (!churchName.trim()) return
    setSaving(true)
    setSaveError('')

    try {
      const org = await createOrganization({
        name: churchName.trim(),
        attendance_range: attendance || null,
      })

      await updateProfile({
        org_id: org.id,
        onboarding_step: 3,
      })

      await updateStep(2, {
        org_id: org.id,
        church_name: churchName.trim(),
        church_code: org.code,
        answers: {
          ...(session?.answers || {}),
          church_name: churchName.trim(),
          attendance_range: attendance,
        },
      })

      navigate('/church/onboarding/step-3', { replace: true })
    } catch (err) {
      setSaveError('Having trouble saving — try again')
      setSaving(false)
    }
  }

  const canContinue = churchName.trim().length >= 2 && attendance

  return (
    <OnboardingLayout currentStep={2}>
      <motion.div variants={fade} initial="hidden" animate="visible">
        <h1 className="font-display text-[24px] font-medium text-shepherd-deep">
          What&rsquo;s the name of your church?
        </h1>
        <p className="mt-2 font-body text-[14px] italic text-shepherd-brown leading-relaxed">
          Use the full name — this is how members
          and seekers will find you.
        </p>

        {/* Church name input */}
        <div className="mt-8">
          <input
            type="text"
            value={churchName}
            onChange={e => setChurchName(e.target.value.slice(0, 60))}
            placeholder="Grace Community Church"
            className="w-full rounded-[14px] border-[1.5px] border-shepherd-linen bg-shepherd-mist px-5 py-[18px] font-body text-[18px] text-shepherd-deep placeholder:italic placeholder:text-shepherd-dust outline-none transition-colors focus:border-shepherd-gold/50"
          />

          {/* Live code preview */}
          <AnimatePresence>
            {previewCode && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="mt-2 font-ui text-[11px] font-light text-shepherd-dust"
              >
                Your church code will be: <span className="font-medium text-shepherd-gold-d">{previewCode}</span>
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        {/* Attendance question — appears after name */}
        <AnimatePresence>
          {churchName.trim().length >= 2 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="overflow-hidden"
            >
              <div className="mt-8">
                <p className="font-ui text-[13px] font-medium text-shepherd-bark mb-3">
                  About how many people attend?
                </p>
                <div className="flex flex-wrap gap-2">
                  {ATTENDANCE_OPTIONS.map(opt => (
                    <button
                      key={opt.value}
                      onClick={() => setAttendance(opt.value)}
                      className={[
                        'rounded-[100px] border px-[18px] py-2.5 font-ui text-[13px] transition-all cursor-pointer',
                        attendance === opt.value
                          ? 'border-shepherd-gold bg-shepherd-gold-g text-shepherd-gold-d font-medium'
                          : 'border-shepherd-linen text-shepherd-brown hover:border-shepherd-gold/30',
                      ].join(' ')}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Error display */}
        {saveError && (
          <p className="mt-4 font-body text-[13px] italic text-shepherd-ember text-center">
            {saveError}
          </p>
        )}

        {/* Continue button */}
        <AnimatePresence>
          {canContinue && (
            <motion.button
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              onClick={handleContinue}
              disabled={saving}
              className="mt-10 w-full rounded-[16px] bg-shepherd-gold px-6 py-4 font-display text-[17px] font-medium text-shepherd-deep transition-all hover:bg-shepherd-gold-d active:scale-[0.98] disabled:opacity-60 cursor-pointer"
            >
              {saving ? 'Setting up…' : 'Continue →'}
            </motion.button>
          )}
        </AnimatePresence>
      </motion.div>
    </OnboardingLayout>
  )
}
