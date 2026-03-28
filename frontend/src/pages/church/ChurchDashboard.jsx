import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import ChurchLayout from '@/components/church/ChurchLayout'
import { ShepherdAvatar } from '@/components/ui/ShepherdAvatar'
import { useChurchStore } from '@/stores/churchStore'
import { useAuthStore } from '@/stores/authStore'
import api from '@/lib/api'

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
}

const fadeUp = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.25 } },
}

function scoreColor(score) {
  if (score >= 90) return 'text-shepherd-moss-l'
  if (score >= 75) return 'text-shepherd-gold-d'
  return 'text-shepherd-ember'
}

function WelcomeOverlay({ churchName, churchCode, onDismiss }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center px-5"
      style={{ background: 'rgba(28,15,8,0.6)' }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="rounded-3xl bg-shepherd-cream p-10 max-w-[480px] w-full shadow-[var(--shadow-deep)]"
      >
        {/* Flame */}
        <svg viewBox="0 0 24 32" fill="none" className="w-8 h-8 text-shepherd-gold" style={{ animation: 'candleFlicker 3s ease-in-out infinite' }}>
          <path d="M12 2C8 8 4 12 4 18a8 8 0 0016 0c0-6-4-10-8-16z" stroke="currentColor" strokeWidth="1.5" fill="currentColor" fillOpacity="0.15" />
          <path d="M12 10c-2 3-4 5-4 8a4 4 0 008 0c0-3-2-5-4-8z" fill="currentColor" fillOpacity="0.3" />
        </svg>

        <h2 className="mt-5 font-display text-[26px] font-medium italic text-shepherd-deep leading-tight">
          {churchName} is live on Shepherd.
        </h2>

        <p className="mt-3 font-body text-[15px] italic text-shepherd-brown leading-relaxed">
          Your community has a home now. Here&rsquo;s what
          happens next — your members can find you
          through your church code, your discovery
          profile is live, and the AI starts building
          your pastoral health picture as people join.
        </p>

        <div className="mt-6 space-y-2">
          {[
            { text: 'Share your church code with your congregation', icon: '📬' },
            { text: 'Designate your first shepherd', icon: '🌿' },
            { text: 'Complete your church profile', icon: '✏️' },
          ].map(card => (
            <div
              key={card.text}
              className="flex items-center gap-3 rounded-[12px] border border-shepherd-linen px-4 py-3.5"
            >
              <span className="text-sm">{card.icon}</span>
              <span className="font-ui text-[13px] text-shepherd-bark">
                {card.text} →
              </span>
            </div>
          ))}
        </div>

        <button
          onClick={onDismiss}
          className="mt-6 w-full rounded-[14px] border border-shepherd-linen bg-transparent px-5 py-3.5 font-ui text-[14px] font-medium text-shepherd-deep hover:bg-shepherd-mist transition-colors cursor-pointer"
        >
          Go to my dashboard
        </button>
      </motion.div>
    </motion.div>
  )
}

function EmptyDashboard({ churchCode, churchName, profile, navigate, code }) {
  const [codeCopied, setCodeCopied] = useState(false)

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(churchCode)
      setCodeCopied(true)
      setTimeout(() => setCodeCopied(false), 2000)
    } catch { /* clipboard unavailable */ }
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {/* Share code card */}
      <div className="rounded-[20px] border border-shepherd-linen bg-shepherd-cream p-6 flex flex-col items-center text-center">
        <div className="rounded-[16px] bg-shepherd-deep px-6 py-4 mb-4">
          <p className="font-display text-[28px] font-bold text-shepherd-gold tracking-wider">
            {churchCode}
          </p>
        </div>
        <p className="font-ui text-[14px] font-medium text-shepherd-deep">Share your church code</p>
        <p className="mt-1 font-body text-[12px] italic text-shepherd-brown">Members enter this to join.</p>
        <div className="mt-3 flex gap-2">
          <button
            onClick={copyCode}
            className="rounded-[100px] border border-shepherd-linen px-4 py-2 font-ui text-[12px] text-shepherd-brown hover:border-shepherd-gold/30 cursor-pointer"
          >
            {codeCopied ? 'Copied ✓' : 'Copy'}
          </button>
        </div>
      </div>

      {/* Complete profile card */}
      <div className="rounded-[20px] border border-shepherd-linen bg-shepherd-cream p-6">
        <p className="font-ui text-[14px] font-medium text-shepherd-deep">Complete your profile</p>
        <div className="mt-3 h-2 rounded-full bg-shepherd-linen overflow-hidden">
          <div className="h-full bg-shepherd-gold rounded-full" style={{ width: '40%' }} />
        </div>
        <p className="mt-2 font-body text-[12px] italic text-shepherd-brown">
          A complete profile appears in 3× more searches.
        </p>
        <button
          onClick={() => navigate(`/church/${code}/profile`)}
          className="mt-3 font-ui text-[13px] text-shepherd-gold-d hover:text-shepherd-gold transition-colors cursor-pointer"
        >
          Add more details →
        </button>
      </div>

      {/* Designate shepherd card */}
      <div className="rounded-[20px] border border-shepherd-linen bg-shepherd-cream p-6">
        <p className="font-ui text-[14px] font-medium text-shepherd-deep">Designate a shepherd</p>
        <p className="mt-1 font-body text-[12px] italic text-shepherd-brown">
          Your community needs someone to watch over them.
        </p>
        <button
          onClick={() => navigate(`/church/${code}/shepherds`)}
          className="mt-3 font-ui text-[13px] text-shepherd-gold-d hover:text-shepherd-gold transition-colors cursor-pointer"
        >
          Invite a shepherd →
        </button>
      </div>
    </div>
  )
}

export default function ChurchDashboard() {
  const { code } = useParams()
  const navigate = useNavigate()
  const fetchOrganization = useChurchStore(s => s.fetchOrganization)
  const getDashboardStats = useChurchStore(s => s.getDashboardStats)
  const organization = useChurchStore(s => s.organization)
  const profile = useAuthStore(s => s.profile)

  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showWelcome, setShowWelcome] = useState(false)

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      const org = await fetchOrganization(code)
      if (cancelled || !org) { setLoading(false); return }

      try {
        const dismissed = localStorage.getItem(`shepherd_welcome_dismissed_${org.id}`)
        if (!dismissed) {
          setShowWelcome(true)
        }
      } catch { /* fine */ }

      const s = await getDashboardStats(org.id)
      if (!cancelled) {
        setStats(s)
        setLoading(false)
      }
    }
    void load()
    return () => { cancelled = true }
  }, [code, fetchOrganization, getDashboardStats, profile?.id])

  const dismissWelcome = () => {
    setShowWelcome(false)
    if (organization?.id) {
      localStorage.setItem(`shepherd_welcome_dismissed_${organization.id}`, 'true')
    }
  }

  const s = stats || {}
  const hasMembers = (s.totalMembers || 0) > 1
  const firstName = profile?.display_name?.split(' ')[0] || 'Admin'

  const now = new Date()
  const hour = now.getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  return (
    <ChurchLayout>
      {/* Welcome overlay */}
      <AnimatePresence>
        {showWelcome && (
          <WelcomeOverlay
            churchName={organization?.name || 'Your Church'}
            churchCode={organization?.code || code}
            onDismiss={dismissWelcome}
          />
        )}
      </AnimatePresence>

      {/* Page header */}
      <div className="pb-8 border-b border-shepherd-linen mb-10">
        <h1 className="font-display text-[28px] font-medium text-shepherd-deep">
          {greeting}, {firstName}.
        </h1>
        <p className="mt-1 font-body text-[14px] italic text-shepherd-brown">
          {organization?.name || 'Your community'} · {now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
        </p>
      </div>

      {loading ? (
        <div className="space-y-4">
          <div className="h-48 rounded-3xl bg-shepherd-linen animate-pulse" />
          <div className="grid gap-4 sm:grid-cols-3">
            {[0, 1, 2].map(i => <div key={i} className="h-32 rounded-[20px] bg-shepherd-linen animate-pulse" />)}
          </div>
          <div className="space-y-2">
            {[0, 1, 2, 3, 4].map(i => <div key={i} className="h-16 rounded-[14px] bg-shepherd-linen animate-pulse" />)}
          </div>
        </div>
      ) : !hasMembers ? (
        <motion.div variants={stagger} initial="hidden" animate="visible">
          {/* Pasture score — empty state */}
          <motion.div
            variants={fadeUp}
            className="grain-overlay relative overflow-hidden rounded-3xl bg-shepherd-deep p-10 lg:p-12 mb-8"
          >
            <div
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] rounded-full pointer-events-none"
              style={{ background: 'radial-gradient(circle, rgba(212,168,83,0.08), transparent 70%)' }}
            />
            <div className="relative z-10">
              <p className="font-ui text-[10px] font-medium uppercase tracking-[0.12em] text-shepherd-gold/50">
                Church pasture score
              </p>
              <p className="mt-3 font-display text-[80px] font-bold leading-none text-shepherd-gold/30">
                —
              </p>
              <p className="mt-3 font-body text-[13px] italic text-shepherd-brown">
                Your health score builds as members join and start their weekly pulses.
              </p>
            </div>
          </motion.div>

          <motion.div variants={fadeUp}>
            <EmptyDashboard
              churchCode={organization?.code || code}
              churchName={organization?.name}
              profile={profile}
              navigate={navigate}
              code={code}
            />
          </motion.div>
        </motion.div>
      ) : (
        <motion.div variants={stagger} initial="hidden" animate="visible" className="space-y-8">
          {/* Pasture Score Hero Card */}
          <motion.div
            variants={fadeUp}
            className="grain-overlay relative overflow-hidden rounded-3xl bg-shepherd-deep p-10 lg:p-12"
          >
            <div
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] rounded-full pointer-events-none"
              style={{ background: 'radial-gradient(circle, rgba(212,168,83,0.08), transparent 70%)' }}
            />
            <div className="relative z-10 flex flex-col lg:flex-row lg:items-start lg:justify-between gap-8">
              <div>
                <p className="font-ui text-[10px] font-medium uppercase tracking-[0.12em] text-shepherd-gold/50">
                  Church pasture score
                </p>
                <p className="mt-3 font-display text-[80px] font-bold leading-none text-shepherd-gold">
                  {s.pulseRate || 0}
                </p>
                <p className="mt-3 font-ui text-[12px] font-light text-shepherd-tan">
                  {s.weeklyPulses || 0} pulses this week
                </p>
              </div>
              <div className="flex flex-col gap-2 lg:min-w-[220px]">
                {[
                  { label: 'Thriving members', value: s.thriving ?? 0, color: 'text-shepherd-moss-l' },
                  { label: 'Need attention', value: s.wandering ?? 0, color: 'text-shepherd-amber' },
                  { label: 'Lost sheep', value: s.lost ?? 0, color: 'text-shepherd-ember' },
                  { label: 'New this week', value: s.newLamb ?? 0, color: 'text-shepherd-sky' },
                ].map(pill => (
                  <div key={pill.label} className="flex items-center justify-between rounded-[12px] border border-shepherd-gold/10 bg-white/5 px-4 py-3">
                    <span className="font-ui text-[12px] font-light text-shepherd-pale">{pill.label}</span>
                    <span className={['font-display text-lg font-medium', pill.color].join(' ')}>{pill.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Stats row */}
          <motion.div variants={fadeUp} className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-[20px] border border-shepherd-linen bg-shepherd-cream p-5 text-center">
              <p className="font-display text-2xl font-medium text-shepherd-deep">{s.totalMembers || 0}</p>
              <p className="font-ui text-[11px] font-light text-shepherd-dust uppercase tracking-wider mt-1">Members</p>
            </div>
            <div className="rounded-[20px] border border-shepherd-linen bg-shepherd-cream p-5 text-center">
              <p className="font-display text-2xl font-medium text-shepherd-deep">{s.shepherdCount || 0}</p>
              <p className="font-ui text-[11px] font-light text-shepherd-dust uppercase tracking-wider mt-1">Shepherds</p>
            </div>
            <div className="rounded-[20px] border border-shepherd-linen bg-shepherd-cream p-5 text-center">
              <p className="font-display text-2xl font-medium text-shepherd-deep">{s.openAlerts || 0}</p>
              <p className="font-ui text-[11px] font-light text-shepherd-dust uppercase tracking-wider mt-1">Open Alerts</p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </ChurchLayout>
  )
}
