import { Link, useLocation } from 'react-router-dom'

function FlameIcon({ active }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden>
      <path
        d="M12 2C8 6 5 10 5 14a7 7 0 0014 0c0-4-3-8-7-12z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
        fill={active ? 'currentColor' : 'none'}
        fillOpacity={active ? 0.2 : 0}
      />
      <path
        d="M12 12c-1 1.5-2 3-2 4.5a2 2 0 004 0c0-1.5-1-3-2-4.5z"
        stroke="currentColor"
        strokeWidth="1"
        fill={active ? 'currentColor' : 'none'}
        fillOpacity={active ? 0.3 : 0}
      />
    </svg>
  )
}

function HeartbeatIcon({ active }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden>
      <path
        d="M4 12h3l2-7 4 14 2-7h5"
        stroke="currentColor"
        strokeWidth={active ? 2.25 : 1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function LetterIcon({ active }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden>
      <rect
        x="3" y="5" width="18" height="14" rx="2"
        stroke="currentColor"
        strokeWidth="1.5"
        fill={active ? 'currentColor' : 'none'}
        fillOpacity={active ? 0.12 : 0}
      />
      <path
        d="M3 7l9 6 9-6"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function PeopleIcon({ active }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden>
      <circle
        cx="9" cy="7" r="3.5"
        stroke="currentColor"
        strokeWidth="1.5"
        fill={active ? 'currentColor' : 'none'}
        fillOpacity={active ? 0.12 : 0}
      />
      <path
        d="M2 20a7 7 0 0114 0"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <circle cx="17" cy="8" r="2.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M21 20a5 5 0 00-4-4.9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

function ProfileInitial({ active, name }) {
  return (
    <div
      className={[
        'flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-display font-medium',
        active
          ? 'bg-shepherd-gold text-shepherd-deep'
          : 'border border-shepherd-dust text-shepherd-dust',
      ].join(' ')}
    >
      {name?.[0]?.toUpperCase() || '?'}
    </div>
  )
}

const NAV_ITEMS = [
  { to: '/home', label: 'Home', icon: FlameIcon, end: true },
  { to: '/pulse', label: 'Pulse', icon: HeartbeatIcon },
  { to: '/messages', label: 'Messages', icon: LetterIcon },
  { to: '/community', label: 'Community', icon: PeopleIcon },
  { to: '/profile', label: 'Profile', icon: null },
]

function pathMatches(pathname, to, end) {
  if (end) return pathname === to || pathname === '/'
  return pathname === to || pathname.startsWith(`${to}/`)
}

export function BottomNav({ userName }) {
  const location = useLocation()

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-shepherd-gold/[0.12] pb-[env(safe-area-inset-bottom)]"
      style={{
        background: 'rgba(254,252,248,0.92)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
      }}
      aria-label="Main navigation"
    >
      <div className="mobile-container grid max-w-[430px] grid-cols-5 px-2 pt-1.5 pb-1">
        {NAV_ITEMS.map((item) => {
          const { to, label, end } = item
          const active = pathMatches(location.pathname, to, end)

          return (
            <Link
              key={to}
              to={to}
              aria-current={active ? 'page' : undefined}
              className="flex flex-col items-center justify-center gap-0.5 py-1.5 transition-colors"
            >
              {item.icon ? (
                <item.icon active={active} />
              ) : (
                <ProfileInitial active={active} name={userName} />
              )}

              {active && (
                <span className="font-ui text-[10px] font-medium text-shepherd-gold">
                  {label}
                </span>
              )}

              {active && (
                <span className="h-[3px] w-[3px] rounded-full bg-shepherd-gold" />
              )}

              <span
                className={[
                  active ? 'text-shepherd-gold' : 'text-shepherd-dust',
                ].join(' ')}
                style={{ display: active ? 'none' : 'none' }}
              />
            </Link>
          )
        })}
      </div>
    </nav>
  )
}

export function Layout({ children, noNav = false, userName }) {
  return (
    <div className="min-h-screen bg-shepherd-cream">
      <div
        className={[
          'mobile-container min-h-screen max-w-[430px]',
          noNav ? '' : 'pb-[calc(4.5rem+env(safe-area-inset-bottom))]',
        ].filter(Boolean).join(' ')}
      >
        {children}
      </div>
      {!noNav && <BottomNav userName={userName} />}
    </div>
  )
}

export default Layout
