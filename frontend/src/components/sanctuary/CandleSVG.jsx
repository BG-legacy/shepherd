import { useEffect, useRef } from 'react'

export function CandleSVG({ size = 60, slow = false, dimming = false }) {
  const flameRef = useRef(null)
  const glowRef = useRef(null)

  useEffect(() => {
    if (!flameRef.current) return
    let frame
    let start = null

    const animate = (ts) => {
      if (!start) start = ts
      const elapsed = (ts - start) / 1000
      const speed = slow ? 0.6 : 1
      const flicker = 0.85 + 0.15 * Math.sin(elapsed * 3.2 * speed) *
        Math.cos(elapsed * 1.7 * speed)
      const drift = Math.sin(elapsed * 2.1 * speed) * 0.8

      if (flameRef.current) {
        flameRef.current.style.opacity = flicker
        flameRef.current.style.transform = `translateX(${drift}px)`
      }
      if (glowRef.current) {
        const glowPulse = 0.4 + 0.2 * Math.sin(elapsed * 1.5 * speed)
        glowRef.current.style.opacity = glowPulse
      }
      frame = requestAnimationFrame(animate)
    }

    frame = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(frame)
  }, [slow])

  useEffect(() => {
    if (!dimming || !flameRef.current) return
    const el = flameRef.current
    el.style.transition = 'opacity 3s ease'
    const timer = setTimeout(() => { el.style.opacity = '0.3' }, 100)
    return () => clearTimeout(timer)
  }, [dimming])

  const w = size
  const h = size * 1.6

  return (
    <div className="sanctuary-candle relative inline-flex items-center justify-center" style={{ width: w, height: h }}>
      <svg width={w} height={h} viewBox="0 0 60 96" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Glow beneath flame */}
        <circle
          ref={glowRef}
          cx="30"
          cy="40"
          r="24"
          fill="url(#candleGlowGrad)"
          opacity="0.4"
        />

        {/* Candle body */}
        <rect x="22" y="52" width="16" height="36" rx="3" fill="#3D2314" />
        <rect x="22" y="52" width="16" height="36" rx="3" fill="url(#candleBodyGrad)" opacity="0.3" />

        {/* Wick */}
        <line x1="30" y1="42" x2="30" y2="52" stroke="#5C3D2E" strokeWidth="1.5" strokeLinecap="round" />

        {/* Flame */}
        <g ref={flameRef} style={{ transformOrigin: '30px 42px' }}>
          {/* Outer flame */}
          <path
            d="M30 18 C34 28, 38 34, 36 40 C35 44, 25 44, 24 40 C22 34, 26 28, 30 18Z"
            fill="#D4A853"
            opacity="0.7"
          />
          {/* Inner flame */}
          <path
            d="M30 24 C32 30, 34 34, 33 38 C32.5 40, 27.5 40, 27 38 C26 34, 28 30, 30 24Z"
            fill="#E8C87A"
            opacity="0.9"
          />
          {/* Core */}
          <ellipse cx="30" cy="37" rx="2.5" ry="4" fill="#F5E6C0" opacity="0.8" />
        </g>

        <defs>
          <radialGradient id="candleGlowGrad" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0%" stopColor="#D4A853" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#D4A853" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="candleBodyGrad" x1="22" y1="52" x2="38" y2="88">
            <stop offset="0%" stopColor="#A67C68" />
            <stop offset="100%" stopColor="#2C1810" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  )
}
