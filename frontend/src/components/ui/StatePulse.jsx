const STATE_COLORS = {
  thriving: {
    bg: 'bg-shepherd-moss',
    animate: true,
  },
  wandering: {
    bg: 'bg-shepherd-amber',
    animate: false,
  },
  lost: {
    bg: 'bg-shepherd-ember',
    animate: false,
  },
  new_lamb: {
    bg: 'bg-shepherd-sky',
    animate: false,
  },
}

export function StatePulse({ state, size = 8, className = '' }) {
  const cfg = STATE_COLORS[state] ?? STATE_COLORS.wandering

  return (
    <span
      className={[
        'inline-block rounded-full',
        cfg.bg,
        cfg.animate ? 'state-pulse' : '',
        className,
      ].join(' ')}
      style={{ width: size, height: size }}
      aria-label={state?.replace('_', ' ')}
    />
  )
}

export default StatePulse
