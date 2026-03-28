import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import OnboardingLayout from '@/components/church/OnboardingLayout'
import { useAuthStore } from '@/stores/authStore'
import { useOnboardingStore } from '@/stores/onboardingStore'
import api from '@/lib/api'

const fade = {
  hidden: { opacity: 0, y: 8 },
  visible: (i) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.08, duration: 0.3 },
  }),
}

export default function OnboardingStep8() {
  const navigate = useNavigate()
  const user = useAuthStore(s => s.user)
  const profile = useAuthStore(s => s.profile)
  const updateProfile = useAuthStore(s => s.updateProfile)
  const completeOnboarding = useAuthStore(s => s.completeOnboarding)
  const { session, fetchSession, updateStep, markComplete, createInviteToken } = useOnboardingStore()

  const [emails, setEmails] = useState([])
  const [emailInput, setEmailInput] = useState('')
  const [codeCopied, setCodeCopied] = useState(false)
  const [linkCopied, setLinkCopied] = useState(false)
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)
  const [completing, setCompleting] = useState(false)
  const [saveError, setSaveError] = useState('')

  const churchCode = session?.church_code || profile?.org_code || '------'
  const churchName = session?.church_name || profile?.org_name || 'Your Church'
  const shareLink = `${window.location.origin}/join/${churchCode}`

  useEffect(() => {
    if (user) fetchSession(user.id)
  }, [user, fetchSession])

  const addEmails = (text) => {
    const newEmails = text
      .split(/[,;\s]+/)
      .map(e => e.trim().toLowerCase())
      .filter(e => e.includes('@') && !emails.includes(e))
    if (newEmails.length > 0) {
      setEmails(prev => [...prev, ...newEmails])
    }
    setEmailInput('')
  }

  const removeEmail = (email) => {
    setEmails(prev => prev.filter(e => e !== email))
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      addEmails(emailInput)
    }
  }

  const handlePaste = (e) => {
    e.preventDefault()
    const text = e.clipboardData.getData('text')
    addEmails(text)
  }

  const handleSendInvites = async () => {
    if (emails.length === 0) return
    setSending(true)
    setSaveError('')

    const firstFlockId = session?.answers?.first_flock_id

    try {
      for (const email of emails) {
        await createInviteToken({
          org_id: profile.org_id,
          created_by: user.id,
          email,
          role: 'member',
          flock_id: firstFlockId || null,
        })
      }
      setSent(true)
      setSending(false)
    } catch {
      setSaveError('Some invitations failed to send. You can try again from your dashboard.')
      setSending(false)
    }
  }

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(churchCode)
      setCodeCopied(true)
      setTimeout(() => setCodeCopied(false), 2000)
    } catch { /* clipboard unavailable */ }
  }

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareLink)
      setLinkCopied(true)
      setTimeout(() => setLinkCopied(false), 2000)
    } catch { /* clipboard unavailable */ }
  }

  const handleComplete = async () => {
    setCompleting(true)
    setSaveError('')

    try {
      if (profile?.org_id) {
        await api.patch('/api/church/organization', { onboardingComplete: true })
      }
    } catch { /* no auth — skip db write */ }

    try {
      await completeOnboarding()
    } catch { /* no auth — skip */ }

    try {
      await markComplete()
    } catch { /* no auth — skip */ }

    const code = session?.church_code || profile?.org_code || churchCode
    navigate(`/church/${code}/dashboard`, { replace: true })
  }

  return (
    <OnboardingLayout currentStep={8}>
      <motion.div custom={0} variants={fade} initial="hidden" animate="visible">
        <h1 className="font-display text-[24px] font-medium text-shepherd-deep">
          Invite your first members.
        </h1>
        <p className="mt-2 font-body text-[14px] italic text-shepherd-brown leading-relaxed">
          Share the church code or invite directly.
          People can also find your church through
          the Shepherd discovery feed.
        </p>
      </motion.div>

      {/* Church code display */}
      <motion.div
        custom={1} variants={fade} initial="hidden" animate="visible"
        className="mt-8 grain-overlay relative overflow-hidden rounded-[20px] bg-shepherd-deep px-10 py-8 text-center"
      >
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ background: 'radial-gradient(circle at center, rgba(212,168,83,0.08), transparent 60%)' }}
        />
        <div className="relative z-10">
          <p className="font-ui text-[11px] font-light uppercase tracking-wider" style={{ color: 'rgba(212,168,83,0.5)' }}>
            Your church code
          </p>
          <p className="mt-3 font-display text-[52px] font-bold text-shepherd-gold leading-none tracking-wider">
            {churchCode}
          </p>
          <p className="mt-3 font-ui text-[13px] font-light text-shepherd-pale">
            Members enter this code when they sign up.
          </p>
          <button
            onClick={copyCode}
            className="mt-4 font-ui text-[13px] font-medium text-shepherd-gold-d hover:text-shepherd-gold transition-colors cursor-pointer"
          >
            {codeCopied ? 'Copied ✓' : 'Copy code'}
          </button>
        </div>
      </motion.div>

      {/* Invite by email */}
      <motion.div custom={2} variants={fade} initial="hidden" animate="visible" className="mt-8">
        <p className="font-ui text-[12px] font-medium uppercase tracking-wider text-shepherd-dust mb-3">
          Or invite directly
        </p>

        <div className="rounded-[14px] border border-shepherd-linen bg-shepherd-mist p-4">
          {/* Email tags */}
          {emails.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-3">
              {emails.map(email => (
                <span
                  key={email}
                  className="inline-flex items-center gap-1.5 rounded-[100px] bg-shepherd-stone px-3 py-1 font-ui text-[13px] text-shepherd-bark"
                >
                  {email}
                  <button
                    onClick={() => removeEmail(email)}
                    className="text-shepherd-dust hover:text-shepherd-brown text-[14px] cursor-pointer"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          )}

          <input
            type="text"
            value={emailInput}
            onChange={e => setEmailInput(e.target.value)}
            onKeyDown={handleKeyDown}
            onPaste={handlePaste}
            onBlur={() => emailInput && addEmails(emailInput)}
            placeholder="Add email addresses, separated by commas"
            className="w-full bg-transparent font-ui text-[14px] text-shepherd-deep placeholder:text-shepherd-dust outline-none"
          />
        </div>

        {emails.length > 0 && !sent && (
          <button
            onClick={handleSendInvites}
            disabled={sending}
            className="mt-3 w-full rounded-[12px] bg-shepherd-deep px-4 py-3 font-ui text-[14px] font-medium text-shepherd-pale transition-all hover:bg-shepherd-bark disabled:opacity-60 cursor-pointer"
          >
            {sending ? 'Sending…' : `Send ${emails.length} invitation${emails.length > 1 ? 's' : ''}`}
          </button>
        )}

        {sent && (
          <p className="mt-3 font-body text-[13px] italic text-shepherd-moss text-center">
            {emails.length} invitation{emails.length > 1 ? 's' : ''} sent. ✓
          </p>
        )}
      </motion.div>

      {/* Share link */}
      <motion.div custom={3} variants={fade} initial="hidden" animate="visible" className="mt-8">
        <p className="font-ui text-[12px] font-medium uppercase tracking-wider text-shepherd-dust mb-3">
          Share your church link
        </p>

        <div className="flex items-center gap-2 rounded-[10px] border border-shepherd-linen bg-shepherd-mist px-4 py-3">
          <p className="flex-1 font-ui text-[14px] text-shepherd-bark truncate">
            {shareLink}
          </p>
          <button
            onClick={copyLink}
            className="shrink-0 font-ui text-[13px] font-medium text-shepherd-gold-d hover:text-shepherd-gold transition-colors cursor-pointer"
          >
            {linkCopied ? 'Copied ✓' : 'Copy'}
          </button>
        </div>
      </motion.div>

      {saveError && (
        <p className="mt-4 font-body text-[13px] italic text-shepherd-ember text-center">{saveError}</p>
      )}

      {/* Complete button */}
      <motion.div custom={4} variants={fade} initial="hidden" animate="visible" className="mt-10">
        <button
          onClick={handleComplete}
          disabled={completing}
          className="w-full rounded-[16px] bg-shepherd-gold px-6 py-[18px] transition-all hover:bg-shepherd-gold-d active:scale-[0.98] disabled:opacity-60 cursor-pointer"
        >
          <span className="font-display text-[17px] font-medium text-shepherd-deep">
            {completing ? 'Finishing setup…' : 'Take me to my dashboard →'}
          </span>
        </button>
        <p className="mt-3 text-center font-body text-[11px] italic text-shepherd-gold-d">
          You can always invite more people later.
        </p>
      </motion.div>
    </OnboardingLayout>
  )
}
