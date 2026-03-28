import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import OnboardingLayout from '@/components/church/OnboardingLayout'
import { useAuthStore } from '@/stores/authStore'
import { useOnboardingStore } from '@/stores/onboardingStore'
import api from '@/lib/api'

const fade = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
}

export default function OnboardingStep7() {
  const navigate = useNavigate()
  const user = useAuthStore(s => s.user)
  const profile = useAuthStore(s => s.profile)
  const updateProfile = useAuthStore(s => s.updateProfile)
  const { session, fetchSession, updateStep, createInviteToken } = useOnboardingStore()

  const [choice, setChoice] = useState(null) // 'self' | 'invite'
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteName, setInviteName] = useState('')
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [inviteSent, setInviteSent] = useState(false)

  const flockName = session?.answers?.flock_name || 'your flock'
  const firstFlockId = session?.answers?.first_flock_id

  useEffect(() => {
    if (user) fetchSession(user.id)
  }, [user, fetchSession])

  const handleSelfShepherd = async () => {
    setSaving(true)
    setSaveError('')
    try {
      if (user?.id) {
        await api.patch('/api/users/me', { role: 'CHURCH_ADMIN' })
      }
    } catch { /* no auth — skip db writes, continue */ }
    try {
      await updateProfile({ onboarding_step: 8 })
      await updateStep(7, {
        answers: { ...(session?.answers || {}), shepherd_choice: 'self' },
      })
    } catch { /* continue anyway */ }
    navigate('/church/onboarding/step-8', { replace: true })
  }

  const handleSendInvite = async () => {
    if (!inviteEmail.trim()) return
    setSaving(true)
    setSaveError('')
    try {
      await createInviteToken({
        org_id: profile.org_id,
        created_by: user.id,
        email: inviteEmail.trim(),
        role: 'shepherd',
        flock_id: firstFlockId || null,
      })

      setInviteSent(true)
      setSaving(false)
    } catch {
      setSaveError('Having trouble sending — try again')
      setSaving(false)
    }
  }

  const handleContinueAfterInvite = async () => {
    setSaving(true)
    try {
      await updateProfile({ onboarding_step: 8 })
      await updateStep(7, {
        answers: {
          ...(session?.answers || {}),
          shepherd_choice: 'invite',
          shepherd_invite_email: inviteEmail.trim(),
        },
      })
    } catch { /* continue anyway */ }
    navigate('/church/onboarding/step-8', { replace: true })
  }

  const handleSkip = async () => {
    try {
      await updateProfile({ onboarding_step: 8 })
      await updateStep(7)
    } catch { /* continue anyway */ }
    navigate('/church/onboarding/step-8', { replace: true })
  }

  return (
    <OnboardingLayout currentStep={7}>
      <motion.div variants={fade} initial="hidden" animate="visible">
        <h1 className="font-display text-[24px] font-medium text-shepherd-deep">
          Invite your first shepherd.
        </h1>
        <p className="mt-2 font-body text-[14px] italic text-shepherd-brown leading-relaxed">
          A shepherd is someone in your community who
          cares for a group of members. They&rsquo;ll see
          who&rsquo;s struggling, receive weekly summaries,
          and reach out when someone goes quiet.
        </p>
        <p className="mt-2 font-body text-[14px] italic text-shepherd-brown">
          You can be the shepherd yourself to start.
        </p>

        <div className="mt-8 space-y-3">
          {/* Option 1: Self */}
          <button
            onClick={() => setChoice('self')}
            className={[
              'w-full rounded-[16px] border-[1.5px] px-6 py-5 text-left transition-all cursor-pointer',
              choice === 'self'
                ? 'border-shepherd-gold bg-shepherd-gold-g'
                : 'border-shepherd-linen bg-shepherd-cream hover:border-shepherd-gold/30',
            ].join(' ')}
          >
            <p className="font-ui text-[15px] font-medium text-shepherd-deep">
              I&rsquo;ll be the shepherd for now
            </p>
            <AnimatePresence>
              {choice === 'self' && (
                <motion.p
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-2 font-body text-[13px] italic text-shepherd-brown"
                >
                  We&rsquo;ll assign you as shepherd of {flockName}.
                </motion.p>
              )}
            </AnimatePresence>
          </button>

          {/* Option 2: Invite */}
          <button
            onClick={() => setChoice('invite')}
            className={[
              'w-full rounded-[16px] border-[1.5px] px-6 py-5 text-left transition-all cursor-pointer',
              choice === 'invite'
                ? 'border-shepherd-gold bg-shepherd-gold-g'
                : 'border-shepherd-linen bg-shepherd-cream hover:border-shepherd-gold/30',
            ].join(' ')}
          >
            <p className="font-ui text-[15px] font-medium text-shepherd-deep">
              Invite someone else
            </p>

            <AnimatePresence>
              {choice === 'invite' && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                  onClick={e => e.stopPropagation()}
                >
                  <div className="mt-4 space-y-3">
                    <input
                      type="email"
                      value={inviteEmail}
                      onChange={e => setInviteEmail(e.target.value)}
                      placeholder="shepherd@yourchurch.com"
                      className="w-full rounded-[10px] border border-shepherd-linen bg-white px-4 py-3 font-ui text-[14px] text-shepherd-deep placeholder:text-shepherd-dust outline-none focus:border-shepherd-gold/50"
                    />
                    <input
                      type="text"
                      value={inviteName}
                      onChange={e => setInviteName(e.target.value)}
                      placeholder="Their name (optional)"
                      className="w-full rounded-[10px] border border-shepherd-linen bg-white px-4 py-3 font-ui text-[14px] text-shepherd-deep placeholder:text-shepherd-dust outline-none focus:border-shepherd-gold/50"
                    />

                    {!inviteSent ? (
                      <button
                        onClick={handleSendInvite}
                        disabled={!inviteEmail.trim() || saving}
                        className="w-full rounded-[12px] bg-shepherd-deep px-4 py-3 font-ui text-[14px] font-medium text-shepherd-pale transition-all hover:bg-shepherd-bark disabled:opacity-40 cursor-pointer"
                      >
                        {saving ? 'Sending…' : 'Send invitation'}
                      </button>
                    ) : (
                      <p className="font-body text-[13px] italic text-shepherd-moss">
                        Invitation sent to {inviteEmail}. ✓
                      </p>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </button>
        </div>

        {saveError && (
          <p className="mt-4 font-body text-[13px] italic text-shepherd-ember text-center">{saveError}</p>
        )}

        {/* Action buttons */}
        {choice === 'self' && (
          <button
            onClick={handleSelfShepherd}
            disabled={saving}
            className="mt-10 w-full rounded-[16px] bg-shepherd-gold px-6 py-4 font-display text-[17px] font-medium text-shepherd-deep transition-all hover:bg-shepherd-gold-d active:scale-[0.98] disabled:opacity-60 cursor-pointer"
          >
            {saving ? 'Setting up…' : 'Continue →'}
          </button>
        )}

        {choice === 'invite' && inviteSent && (
          <button
            onClick={handleContinueAfterInvite}
            className="mt-10 w-full rounded-[16px] bg-shepherd-gold px-6 py-4 font-display text-[17px] font-medium text-shepherd-deep transition-all hover:bg-shepherd-gold-d active:scale-[0.98] cursor-pointer"
          >
            Continue →
          </button>
        )}

        <button
          onClick={handleSkip}
          className="mt-4 w-full text-center font-ui text-[13px] text-shepherd-dust hover:text-shepherd-brown transition-colors cursor-pointer"
        >
          Set up shepherds later →
        </button>
      </motion.div>
    </OnboardingLayout>
  )
}
