const SIZE_MAP = {
  sm: { px: 72, stroke: 6, text: 'text-sm' },
  md: { px: 112, stroke: 8, text: 'text-lg' },
  lg: { px: 160, stroke: 10, text: 'text-2xl' },
}

export function ScoreRing({ score = 0, size = 'md', label }) {
  const cfg = SIZE_MAP[size] ?? SIZE_MAP.md
  const { px, stroke, text } = cfg
  const r = (px - stroke) / 2
  const c = 2 * Math.PI * r
  const clamped = Math.max(0, Math.min(100, Number(score) || 0))
  const offset = c - (clamped / 100) * c

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: px, height: px }}>
        <svg
          width={px}
          height={px}
          viewBox={`0 0 ${px} ${px}`}
          className="-rotate-90"
          aria-hidden
        >
          <circle
            cx={px / 2}
            cy={px / 2}
            r={r}
            fill="none"
            stroke="currentColor"
            strokeWidth={stroke}
            className="text-brown-deep/10"
          />
          <circle
            cx={px / 2}
            cy={px / 2}
            r={r}
            fill="none"
            stroke="currentColor"
            strokeWidth={stroke}
            strokeDasharray={c}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className="text-gold-warm transition-[stroke-dashoffset] duration-500"
          />
        </svg>
        <div
          className={[
            'font-display pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-brown-deep',
            text,
          ].join(' ')}
        >
          <span className="font-semibold tabular-nums">{Math.round(clamped)}</span>
        </div>
      </div>
      {label ? (
        <span className="font-ui max-w-[12rem] text-center text-xs font-medium text-brown-mid">
          {label}
        </span>
      ) : null}
    </div>
  )
}

export default ScoreRing
