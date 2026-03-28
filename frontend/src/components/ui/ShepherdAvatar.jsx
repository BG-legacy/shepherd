const SIZE_MAP = {
  xs: 'h-7 w-7 text-[11px]',
  sm: 'h-9 w-9 text-[13px]',
  md: 'h-10 w-10 text-[14px]',
  lg: 'h-14 w-14 text-[18px]',
  xl: 'h-[72px] w-[72px] text-[28px]',
}

export function ShepherdAvatar({
  name,
  photo,
  anonymous = false,
  size = 'md',
  className = '',
}) {
  const sizeClass = SIZE_MAP[size] ?? SIZE_MAP.md
  const initial = name?.[0]?.toUpperCase() || '?'

  if (anonymous) {
    return (
      <div
        className={[
          'flex items-center justify-center rounded-full bg-shepherd-dust/30 text-shepherd-dust',
          sizeClass,
          className,
        ].join(' ')}
        aria-label="Anonymous"
      >
        <svg viewBox="0 0 20 20" fill="none" className="w-1/2 h-1/2">
          <path
            d="M10 3a4 4 0 100 8 4 4 0 000-8zM3 18a7 7 0 0114 0"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      </div>
    )
  }

  if (photo) {
    return (
      <img
        src={photo}
        alt={name || 'Avatar'}
        className={[
          'rounded-full object-cover',
          sizeClass,
          className,
        ].join(' ')}
      />
    )
  }

  return (
    <div
      className={[
        'flex items-center justify-center rounded-full font-display font-medium text-shepherd-cream',
        sizeClass,
        className,
      ].join(' ')}
      style={{
        background: 'linear-gradient(135deg, var(--color-shepherd-gold), var(--color-shepherd-bark))',
      }}
      aria-label={name}
    >
      {initial}
    </div>
  )
}

export default ShepherdAvatar
