import { useState } from 'react'
import { NavLink, useParams, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/stores/authStore'
import { ShepherdAvatar } from '@/components/ui/ShepherdAvatar'

const NAV_SECTIONS = [
  {
    label: 'Overview',
    items: [
      { label: 'Dashboard', path: 'dashboard', roles: ['church_admin', 'pastor', 'lead_shepherd'], icon: OverviewIcon },
      { label: 'Reports', path: 'reports', roles: ['church_admin', 'pastor'], icon: ReportsIcon },
    ],
  },
  {
    label: 'Community',
    items: [
      { label: 'Members', path: 'members', roles: ['church_admin', 'pastor', 'lead_shepherd'], icon: MembersIcon },
      { label: 'Flocks', path: 'flocks', roles: ['church_admin', 'pastor', 'lead_shepherd'], icon: FlocksIcon },
      { label: 'Shepherds', path: 'shepherds', roles: ['church_admin', 'pastor', 'lead_shepherd'], icon: ShepherdsIcon },
    ],
  },
  {
    label: 'Church',
    items: [
      { label: 'Events', path: 'events', roles: ['church_admin', 'pastor', 'lead_shepherd'], icon: EventsIcon },
    ],
  },
  {
    label: 'Discover',
    items: [
      { label: 'Church Profile', path: 'profile', roles: ['church_admin'], icon: DiscoveryIcon },
      { label: 'Discovery Preview', path: 'discovery', roles: ['church_admin'], icon: DiscoveryIcon },
    ],
  },
  {
    label: 'Settings',
    items: [
      { label: 'Settings', path: 'settings', roles: ['church_admin'], icon: SettingsIcon },
    ],
  },
]

function OverviewIcon() {
  return (
    <svg viewBox="0 0 18 18" fill="none" className="w-[18px] h-[18px]">
      <rect x="2" y="2" width="5.5" height="5.5" rx="1.5" stroke="currentColor" strokeWidth="1.25" />
      <rect x="10.5" y="2" width="5.5" height="5.5" rx="1.5" stroke="currentColor" strokeWidth="1.25" />
      <rect x="2" y="10.5" width="5.5" height="5.5" rx="1.5" stroke="currentColor" strokeWidth="1.25" />
      <rect x="10.5" y="10.5" width="5.5" height="5.5" rx="1.5" stroke="currentColor" strokeWidth="1.25" />
    </svg>
  )
}

function MembersIcon() {
  return (
    <svg viewBox="0 0 18 18" fill="none" className="w-[18px] h-[18px]">
      <circle cx="7" cy="5.5" r="3" stroke="currentColor" strokeWidth="1.25" />
      <path d="M2 16a5 5 0 0110 0" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
      <circle cx="13" cy="6.5" r="2" stroke="currentColor" strokeWidth="1.25" />
      <path d="M16 16a3.5 3.5 0 00-3-3.4" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
    </svg>
  )
}

function FlocksIcon() {
  return (
    <svg viewBox="0 0 18 18" fill="none" className="w-[18px] h-[18px]">
      <path d="M9 2C6 2 4 5 4 8c0 2 1 4 3 5.5L9 15l2-1.5c2-1.5 3-3.5 3-5.5 0-3-2-6-5-6z" stroke="currentColor" strokeWidth="1.25" />
    </svg>
  )
}

function ShepherdsIcon() {
  return (
    <svg viewBox="0 0 18 18" fill="none" className="w-[18px] h-[18px]">
      <circle cx="9" cy="6" r="3" stroke="currentColor" strokeWidth="1.25" />
      <path d="M4 16a5 5 0 0110 0" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
    </svg>
  )
}

function ReportsIcon() {
  return (
    <svg viewBox="0 0 18 18" fill="none" className="w-[18px] h-[18px]">
      <path d="M3 3v12h12" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M6 12l3-3 3 1.5L15 6" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function DiscoveryIcon() {
  return (
    <svg viewBox="0 0 18 18" fill="none" className="w-[18px] h-[18px]">
      <circle cx="8" cy="8" r="5.5" stroke="currentColor" strokeWidth="1.25" />
      <path d="M16 16l-3.5-3.5" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
    </svg>
  )
}

function EventsIcon() {
  return (
    <svg viewBox="0 0 18 18" fill="none" className="w-[18px] h-[18px]">
      <rect x="2" y="3" width="14" height="13" rx="2" stroke="currentColor" strokeWidth="1.25" />
      <path d="M2 7h14" stroke="currentColor" strokeWidth="1.25" />
      <path d="M6 1v4M12 1v4" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
    </svg>
  )
}

function SettingsIcon() {
  return (
    <svg viewBox="0 0 18 18" fill="none" className="w-[18px] h-[18px]">
      <circle cx="9" cy="9" r="2.5" stroke="currentColor" strokeWidth="1.25" />
      <path d="M9 2v2.5M9 13.5V16M3.5 5L5.3 6.8M12.7 11.2L14.5 13M2 9h2.5M13.5 9H16M3.5 13l1.8-1.8M12.7 6.8L14.5 5" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
    </svg>
  )
}

export default function ChurchLayout({ children }) {
  const { code } = useParams()
  const navigate = useNavigate()
  const profile = useAuthStore(s => s.profile)
  const signOut = useAuthStore(s => s.signOut)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  const userRole = profile?.role || 'member'
  const allItems = NAV_SECTIONS.flatMap(s => s.items)
  const visibleItems = allItems.filter(item => item.roles.includes(userRole))

  const handleSignOut = async () => {
    await signOut()
    navigate('/')
  }

  return (
    <div className="flex min-h-screen bg-shepherd-cream">

      {/* Desktop sidebar — 260px */}
      <aside className="hidden lg:flex lg:w-[260px] lg:flex-col lg:fixed lg:inset-y-0 border-r border-shepherd-linen bg-shepherd-mist">
        {/* Top — branding */}
        <div className="flex h-[60px] items-center gap-3 px-6 border-b border-shepherd-linen">
          <svg viewBox="0 0 20 20" fill="none" className="w-5 h-5 text-shepherd-gold">
            <path d="M10 2C6 2 4 6 4 9c0 2 1 4 3 5.5L10 17l3-2.5C15 13 16 11 16 9c0-3-2-7-6-7z" stroke="currentColor" strokeWidth="1.5" fill="currentColor" fillOpacity="0.15" />
          </svg>
          <div>
            <p className="font-display text-[14px] font-medium text-shepherd-deep">Shepherd</p>
            <p className="font-ui text-[10px] font-light text-shepherd-brown truncate max-w-[160px]">
              {profile?.org_name || 'Church Admin'}
            </p>
          </div>
        </div>

        {/* Nav sections */}
        <nav className="flex-1 overflow-y-auto py-4">
          {NAV_SECTIONS.map((section) => {
            const sectionItems = section.items.filter(i => i.roles.includes(userRole))
            if (sectionItems.length === 0) return null

            return (
              <div key={section.label} className="mb-2">
                <div className="px-6 py-2">
                  <span className="font-ui text-[9px] font-medium uppercase tracking-[0.12em] text-shepherd-dust">
                    {section.label}
                  </span>
                </div>
                <div className="px-2 space-y-0.5">
                  {sectionItems.map(item => {
                    const Icon = item.icon
                    return (
                      <NavLink
                        key={item.path}
                        to={`/church/${code}/${item.path}`}
                        className={({ isActive }) =>
                          [
                            'flex items-center gap-3 rounded-[12px] px-4 py-2.5 transition-all duration-200',
                            isActive
                              ? 'bg-shepherd-gold-g border border-shepherd-gold/20 font-medium'
                              : 'border border-transparent hover:bg-shepherd-stone',
                          ].join(' ')
                        }
                      >
                        {({ isActive }) => (
                          <>
                            <span className={isActive ? 'text-shepherd-gold' : 'text-shepherd-dust'}>
                              <Icon />
                            </span>
                            <span className={[
                              'font-ui text-[14px]',
                              isActive ? 'text-shepherd-deep font-medium' : 'text-shepherd-bark',
                            ].join(' ')}>
                              {item.label}
                            </span>
                          </>
                        )}
                      </NavLink>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </nav>

        {/* Bottom — admin profile */}
        <div className="border-t border-shepherd-linen px-4 py-4">
          <div className="flex items-center gap-3 px-2 py-2">
            <ShepherdAvatar name={profile?.display_name} size="sm" />
            <div className="flex-1 min-w-0">
              <p className="font-ui text-[13px] font-medium text-shepherd-deep truncate">
                {profile?.display_name || 'Admin'}
              </p>
              <span className="inline-block mt-0.5 rounded-[100px] bg-shepherd-gold-g px-2 py-0.5 font-ui text-[10px] font-light text-shepherd-gold-d">
                Church Admin
              </span>
            </div>
          </div>
          <button
            onClick={handleSignOut}
            className="mt-1 w-full px-2 font-ui text-[12px] text-shepherd-dust hover:text-shepherd-brown transition-colors text-left cursor-pointer"
          >
            Sign out
          </button>
        </div>
      </aside>

      {/* Mobile bottom nav */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 flex lg:hidden items-center justify-around border-t border-shepherd-gold/[0.12] px-2 py-1.5 pb-[env(safe-area-inset-bottom)]"
        style={{ background: 'rgba(254,252,248,0.92)', backdropFilter: 'blur(16px)' }}
      >
        {visibleItems.slice(0, 5).map(item => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.path}
              to={`/church/${code}/${item.path}`}
              className={({ isActive }) =>
                [
                  'flex flex-col items-center gap-0.5 px-2 py-1.5 rounded-lg font-ui text-[10px] transition-colors',
                  isActive ? 'text-shepherd-gold font-medium' : 'text-shepherd-dust',
                ].join(' ')
              }
            >
              <Icon />
              <span>{item.label}</span>
            </NavLink>
          )
        })}
        {visibleItems.length > 5 && (
          <button
            onClick={() => setMobileNavOpen(!mobileNavOpen)}
            className="flex flex-col items-center gap-0.5 px-2 py-1.5 rounded-lg font-ui text-[10px] text-shepherd-dust cursor-pointer"
          >
            <svg viewBox="0 0 18 18" fill="none" className="w-[18px] h-[18px]">
              <circle cx="9" cy="4" r="1.2" fill="currentColor" />
              <circle cx="9" cy="9" r="1.2" fill="currentColor" />
              <circle cx="9" cy="14" r="1.2" fill="currentColor" />
            </svg>
            <span>More</span>
          </button>
        )}
      </nav>

      {/* Mobile "more" drawer */}
      {mobileNavOpen && (
        <>
          <div className="fixed inset-0 z-40 bg-shepherd-deep/30 lg:hidden" onClick={() => setMobileNavOpen(false)} />
          <div className="fixed bottom-16 left-0 right-0 z-50 lg:hidden rounded-t-3xl bg-shepherd-cream border-t border-shepherd-linen p-5 shadow-[var(--shadow-deep)]">
            {visibleItems.slice(5).map(item => {
              const Icon = item.icon
              return (
                <NavLink
                  key={item.path}
                  to={`/church/${code}/${item.path}`}
                  onClick={() => setMobileNavOpen(false)}
                  className={({ isActive }) =>
                    [
                      'flex items-center gap-3 rounded-[12px] px-4 py-3 font-ui text-[14px] transition-colors',
                      isActive ? 'bg-shepherd-gold-g text-shepherd-gold-d font-medium' : 'text-shepherd-bark hover:bg-shepherd-stone',
                    ].join(' ')
                  }
                >
                  <Icon />
                  {item.label}
                </NavLink>
              )
            })}
            <button
              onClick={handleSignOut}
              className="mt-2 flex w-full items-center gap-3 rounded-[12px] px-4 py-3 font-ui text-[14px] text-shepherd-dust hover:bg-shepherd-stone transition-colors cursor-pointer"
            >
              Sign out
            </button>
          </div>
        </>
      )}

      {/* Main content area */}
      <main className="flex-1 lg:ml-[260px] pb-20 lg:pb-0">
        <div className="px-6 py-10 lg:px-12 max-w-[1080px] mx-auto">
          {children}
        </div>
      </main>
    </div>
  )
}
