const STATE_CONFIG = {
  thriving: {
    label: 'Thriving',
    dotClass: 'bg-shepherd-moss state-pulse',
    textClass: 'text-shepherd-moss',
    bgClass: 'bg-state-thriving-bg',
    borderClass: 'border-state-thriving-border',
  },
  wandering: {
    label: 'Wandering',
    dotClass: 'bg-shepherd-amber',
    textClass: 'text-shepherd-amber',
    bgClass: 'bg-state-wandering-bg',
    borderClass: 'border-state-wandering-border',
  },
  lost: {
    label: 'Lost',
    dotClass: 'bg-shepherd-ember',
    textClass: 'text-shepherd-ember',
    bgClass: 'bg-state-lost-bg',
    borderClass: 'border-state-lost-border',
  },
  new_lamb: {
    label: 'New',
    dotClass: 'bg-shepherd-sky',
    textClass: 'text-shepherd-sky',
    bgClass: 'bg-state-new-lamb-bg',
    borderClass: 'border-state-new-lamb-border',
  },
}

const POST_TYPE_CONFIG = {
  answered: {
    label: '✓ Answered',
    bgClass: 'bg-badge-answered-bg',
    textClass: 'text-badge-answered-text',
  },
  milestone: {
    label: '★ Milestone',
    bgClass: 'bg-badge-milestone-bg',
    textClass: 'text-badge-milestone-text',
  },
  prayer: {
    label: 'Prayer',
    bgClass: 'bg-badge-prayer-bg',
    textClass: 'text-badge-prayer-text',
  },
  praise: {
    label: 'Praise',
    bgClass: 'bg-badge-praise-bg',
    textClass: 'text-badge-praise-text',
  },
}

export function ShepherdStateBadge({ state, size = 'md' }) {
  const cfg = STATE_CONFIG[state] ?? STATE_CONFIG.wandering
  const isSmall = size === 'sm'

  return (
    <span className="flex flex-col items-center gap-1">
      <span
        className={[
          'rounded-full',
          cfg.dotClass,
          isSmall ? 'h-2 w-2' : 'h-2.5 w-2.5',
        ].join(' ')}
        aria-hidden
      />
      <span
        className={[
          'font-ui font-light uppercase tracking-wider',
          cfg.textClass,
          isSmall ? 'text-[9px]' : 'text-[10px]',
        ].join(' ')}
      >
        {cfg.label}
      </span>
    </span>
  )
}

export function ShepherdPostBadge({ type }) {
  const cfg = POST_TYPE_CONFIG[type]
  if (!cfg) return null

  return (
    <span
      className={[
        'inline-flex items-center rounded-[100px] px-2 py-0.5',
        'font-ui text-[10px] font-medium uppercase tracking-[0.1em]',
        cfg.bgClass,
        cfg.textClass,
      ].join(' ')}
    >
      {cfg.label}
    </span>
  )
}

export function ShepherdStatusPill({ label, color = 'gold' }) {
  const colorMap = {
    gold: 'bg-shepherd-gold-g text-shepherd-gold-d border-shepherd-gold/20',
    moss: 'bg-state-thriving-bg text-shepherd-moss border-shepherd-moss/20',
    ember: 'bg-state-lost-bg text-shepherd-ember border-shepherd-ember/20',
    amber: 'bg-state-wandering-bg text-shepherd-amber border-shepherd-amber/20',
    sky: 'bg-state-new-lamb-bg text-shepherd-sky border-shepherd-sky/20',
    stone: 'bg-shepherd-stone text-shepherd-dust border-shepherd-linen',
  }

  return (
    <span
      className={[
        'inline-flex items-center rounded-[100px] border px-2.5 py-1',
        'font-ui text-[10px] font-light',
        colorMap[color] ?? colorMap.gold,
      ].join(' ')}
    >
      {label}
    </span>
  )
}

export { ShepherdStateBadge as SheepStateIndicator }
export default ShepherdStateBadge
