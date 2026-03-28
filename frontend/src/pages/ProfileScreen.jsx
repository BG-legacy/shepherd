import { useNavigate } from 'react-router-dom'
import { Layout } from '@/components/ui/Layout'
import { ShepherdAvatar } from '@/components/ui/ShepherdAvatar'
import { useAuthStore } from '@/stores/authStore'

const PULSE_COLORS = {
  thriving: 'bg-shepherd-moss',
  okay: 'bg-shepherd-sky',
  getting_by: 'bg-shepherd-amber',
  struggling: 'bg-shepherd-ember',
  null: 'bg-shepherd-linen',
}

const MOCK_PULSE_HISTORY = [
  { week: 'W1', state: 'thriving' },
  { week: 'W2', state: 'okay' },
  { week: 'W3', state: 'thriving' },
  { week: 'W4', state: 'getting_by' },
  { week: 'W5', state: 'thriving' },
  { week: 'W6', state: 'okay' },
  { week: 'W7', state: 'thriving' },
  { week: 'W8', state: 'thriving' },
]

const SETTINGS_ROWS = [
  { label: 'Care preferences', to: '/settings/care' },
  { label: 'Notifications', to: '/settings/notifications' },
  { label: 'Shepherd name', to: '/settings/name' },
  { label: 'Privacy & data', to: '/settings/privacy' },
]

export default function ProfileScreen() {
  const navigate = useNavigate()
  const profile = useAuthStore(s => s.profile)
  const signOut = useAuthStore(s => s.signOut)

  const displayName = profile?.display_name || 'Friend'
  const firstName = displayName.split(' ')[0]

  const streak = MOCK_PULSE_HISTORY.filter(p => p.state !== null).length

  const handleSignOut = async () => {
    await signOut()
    navigate('/')
  }

  return (
    <Layout userName={firstName}>
      <div className="px-6 pt-12 pb-8">

        {/* Personal identity */}
        <div className="flex flex-col items-center">
          <ShepherdAvatar
            name={displayName}
            photo={profile?.avatar_url}
            size="xl"
          />

          <h1 className="mt-4 font-display text-[22px] font-medium text-shepherd-deep">
            {displayName}
          </h1>

          {profile?.shepherd_name && (
            <p className="mt-1 font-body text-[14px] italic text-shepherd-brown">
              Known here as {profile.shepherd_name}
            </p>
          )}

          <p className="mt-1 font-ui text-[12px] font-light text-shepherd-dust">
            {profile?.flock_name || 'Your community'}{profile?.shepherd_display_name ? ` · Shepherd: ${profile.shepherd_display_name}` : ''}
          </p>
        </div>

        {/* Pulse history */}
        <div className="mt-8 rounded-2xl border border-shepherd-linen bg-shepherd-mist px-5 py-5">
          <p className="font-ui text-[10px] font-medium uppercase tracking-[0.12em] text-shepherd-dust">
            YOUR JOURNEY — LAST 8 WEEKS
          </p>

          <div className="mt-4 flex items-end justify-center gap-3">
            {MOCK_PULSE_HISTORY.map((p, i) => {
              const isLast = i === MOCK_PULSE_HISTORY.length - 1
              return (
                <div key={i} className="flex flex-col items-center gap-1.5">
                  <div
                    className={[
                      'h-6 w-6 rounded-full',
                      PULSE_COLORS[p.state] || PULSE_COLORS.null,
                      isLast ? 'ring-2 ring-shepherd-gold ring-offset-2 ring-offset-shepherd-mist' : '',
                    ].join(' ')}
                  />
                  <span className="font-ui text-[9px] font-light text-shepherd-dust">
                    {p.week}
                  </span>
                </div>
              )
            })}
          </div>

          <p className="mt-4 text-center font-body text-[13px] italic text-shepherd-brown">
            You&apos;ve shown up {streak} weeks in a row.
          </p>
        </div>

        {/* Milestones */}
        <div className="mt-4 rounded-2xl border border-shepherd-linen bg-shepherd-mist px-5 py-5">
          <p className="font-ui text-[10px] font-medium uppercase tracking-[0.12em] text-shepherd-dust mb-3">
            MILESTONES
          </p>
          <div className="flex flex-wrap gap-2">
            <span className="rounded-[100px] border border-shepherd-gold/20 bg-shepherd-gold-g px-4 py-2 font-display text-[14px] font-medium italic text-shepherd-gold-d">
              30 days showing up ✓
            </span>
          </div>
        </div>

        {/* Settings */}
        <div className="mt-8">
          {SETTINGS_ROWS.map((row) => (
            <button
              key={row.label}
              onClick={() => navigate(row.to)}
              className="flex w-full items-center justify-between border-b border-shepherd-linen py-3.5 text-left cursor-pointer"
            >
              <span className="font-body text-[15px] text-shepherd-bark">{row.label}</span>
              <svg viewBox="0 0 16 16" fill="none" className="w-4 h-4 text-shepherd-dust">
                <path d="M6 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          ))}

          <button
            onClick={handleSignOut}
            className="mt-6 w-full text-left font-ui text-[14px] font-light text-shepherd-tan cursor-pointer"
          >
            Leave community
          </button>
        </div>
      </div>
    </Layout>
  )
}
