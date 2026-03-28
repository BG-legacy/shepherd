export function CompassIcon({ size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="12" cy="12" r="10" stroke="#D4A853" strokeWidth="1.2" opacity="0.6" />
      <circle cx="12" cy="12" r="1.5" fill="#D4A853" opacity="0.5" />
      <path d="M12 2.5V5" stroke="#D4A853" strokeWidth="1" strokeLinecap="round" opacity="0.4" />
      <path d="M12 19V21.5" stroke="#D4A853" strokeWidth="1" strokeLinecap="round" opacity="0.4" />
      <path d="M2.5 12H5" stroke="#D4A853" strokeWidth="1" strokeLinecap="round" opacity="0.4" />
      <path d="M19 12H21.5" stroke="#D4A853" strokeWidth="1" strokeLinecap="round" opacity="0.4" />
      <polygon points="14,8 16,14 10,16 8,10" fill="#D4A853" opacity="0.2" />
      <polygon points="14,8 10,16" stroke="#D4A853" strokeWidth="0.8" opacity="0.7" />
      <polygon points="16,14 8,10" stroke="#D4A853" strokeWidth="0.8" opacity="0.7" />
    </svg>
  )
}

export function TeardropIcon({ size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M12 3C12 3 6 11 6 15C6 18.314 8.686 21 12 21C15.314 21 18 18.314 18 15C18 11 12 3 12 3Z"
        stroke="#D4A853"
        strokeWidth="1.2"
        fill="rgba(212,168,83,0.1)"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.5 15.5C9.5 14 12 10 12 10"
        stroke="#D4A853"
        strokeWidth="0.8"
        strokeLinecap="round"
        opacity="0.4"
      />
    </svg>
  )
}

export function QuestionIcon({ size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M9 9C9 7.343 10.343 6 12 6C13.657 6 15 7.343 15 9C15 10.306 14.165 11.417 13 11.829V13"
        stroke="#D4A853"
        strokeWidth="1.4"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="12" cy="16.5" r="1" fill="#D4A853" opacity="0.7" />
      <circle cx="12" cy="12" r="10" stroke="#D4A853" strokeWidth="0.6" opacity="0.2" />
    </svg>
  )
}

export function LeafIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M3 13C3 13 3 7 8 4C13 7 13 13 13 13"
        stroke="#4A6741"
        strokeWidth="1.2"
        strokeLinecap="round"
        fill="rgba(74,103,65,0.15)"
      />
      <path
        d="M8 4V12"
        stroke="#4A6741"
        strokeWidth="0.8"
        strokeLinecap="round"
        opacity="0.5"
      />
    </svg>
  )
}

export function ArrowUpIcon({ size = 18, color = '#1A0F08' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M9 14V4M9 4L4.5 8.5M9 4L13.5 8.5"
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function MicIcon({ size = 18, color = '#A67C68' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="6.5" y="2" width="5" height="9" rx="2.5" stroke={color} strokeWidth="1.2" />
      <path d="M4 8.5C4 11.261 6.239 13.5 9 13.5C11.761 13.5 14 11.261 14 8.5" stroke={color} strokeWidth="1.2" strokeLinecap="round" />
      <path d="M9 13.5V16" stroke={color} strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  )
}

export function CandleSmallIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="7" y="9" width="4" height="7" rx="1" fill="#3D2314" />
      <path
        d="M9 3C10 5 11 7 10.5 8.5C10.2 9.3 7.8 9.3 7.5 8.5C7 7 8 5 9 3Z"
        fill="#D4A853"
        style={{ animation: 'candleFlicker 1.2s ease-in-out infinite' }}
      />
      <ellipse cx="9" cy="8" rx="1" ry="1.5" fill="#F5E6C0" opacity="0.6" />
    </svg>
  )
}
