import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import OnboardingLayout from '@/components/church/OnboardingLayout'
import { useAuthStore } from '@/stores/authStore'
import { useOnboardingStore } from '@/stores/onboardingStore'

const fade = {
  hidden: { opacity: 0, y: 8 },
  visible: (i) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.1, duration: 0.35, ease: [0.22, 1, 0.36, 1] },
  }),
}

export default function OnboardingStep1() {
  const navigate = useNavigate()
  const user = useAuthStore(s => s.user)
  const updateProfile = useAuthStore(s => s.updateProfile)
  const { fetchSession, updateStep, initLocalSession } = useOnboardingStore()

  useEffect(() => {
    if (user) {
      fetchSession(user.id)
    } else {
      initLocalSession()
    }
  }, [user, fetchSession, initLocalSession])

  const handleBegin = async () => {
    try {
      await updateProfile({ onboarding_step: 2 })
      await updateStep(1)
      navigate('/church/onboarding/step-2', { replace: true })
    } catch {
      navigate('/church/onboarding/step-2', { replace: true })
    }
  }

  const avatarUrl = user?.user_metadata?.avatar_url
  const fullName = user?.user_metadata?.full_name || user?.user_metadata?.name || user?.email?.split('@')[0] || 'There'
  const email = user?.email

  return (
    <OnboardingLayout currentStep={1}>
      <div className="flex flex-col items-center text-center">
        {/* Google avatar */}
        <motion.div custom={0} variants={fade} initial="hidden" animate="visible">
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt={fullName}
              className="w-[72px] h-[72px] rounded-full border-2 border-shepherd-linen object-cover"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="w-[72px] h-[72px] rounded-full bg-shepherd-gold-g border-2 border-shepherd-linen flex items-center justify-center">
              <span className="font-display text-2xl text-shepherd-gold-d">
                {fullName.charAt(0).toUpperCase()}
              </span>
            </div>
          )}
        </motion.div>

        {/* Name + email */}
        <motion.div custom={1} variants={fade} initial="hidden" animate="visible" className="mt-4">
          <p className="font-ui text-[16px] font-medium text-shepherd-deep">{fullName}</p>
          <p className="font-ui text-[13px] font-light text-shepherd-brown">{email}</p>
        </motion.div>

        {/* Headline */}
        <motion.h1
          custom={2} variants={fade} initial="hidden" animate="visible"
          className="mt-8 font-display text-[28px] font-medium italic text-shepherd-deep leading-tight"
        >
          Let&rsquo;s set up
          <br />
          your church.
        </motion.h1>

        <motion.p
          custom={3} variants={fade} initial="hidden" animate="visible"
          className="mt-3 font-body text-[15px] italic text-shepherd-brown leading-relaxed max-w-[380px]"
        >
          This takes about 5 minutes.
          <br />
          We&rsquo;ll save your progress as you go —
          <br />
          so if you need to step away,
          <br />
          just come back and pick up where you left off.
        </motion.p>

        {/* What we'll cover */}
        <motion.div custom={4} variants={fade} initial="hidden" animate="visible" className="mt-10 space-y-3">
          {[
            'Tell us about your church',
            'Set up your first flock',
            'Invite your first shepherd',
          ].map((item) => (
            <p key={item} className="font-ui text-[13px] font-light text-shepherd-brown">
              <span className="text-shepherd-gold mr-2">✦</span>
              {item}
            </p>
          ))}
        </motion.div>

        {/* CTA */}
        <motion.button
          custom={5} variants={fade} initial="hidden" animate="visible"
          onClick={handleBegin}
          className="mt-10 w-full rounded-[16px] bg-shepherd-gold px-6 py-4 font-display text-[17px] font-medium text-shepherd-deep transition-all hover:bg-shepherd-gold-d active:scale-[0.98] cursor-pointer"
        >
          Let&rsquo;s begin →
        </motion.button>
      </div>
    </OnboardingLayout>
  )
}
