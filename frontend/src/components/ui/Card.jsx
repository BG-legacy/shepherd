import { forwardRef } from 'react'

export const ShepherdCard = forwardRef(function ShepherdCard({
  className = '',
  children,
  dark = false,
  flagged = false,
  hoverable = false,
  onClick,
  ...rest
}, ref) {
  const Component = onClick ? 'button' : 'div'

  return (
    <Component
      ref={ref}
      onClick={onClick}
      className={[
        'rounded-[20px] text-left',
        dark
          ? 'grain-overlay relative bg-shepherd-deep text-shepherd-pale overflow-hidden'
          : 'bg-shepherd-cream border border-shepherd-linen',
        flagged && !dark ? 'border-l-4 border-l-shepherd-ember' : '',
        hoverable ? 'card-hover cursor-pointer' : '',
        onClick ? 'cursor-pointer' : '',
        !dark ? 'shadow-[var(--shadow-card)]' : '',
        className,
      ].filter(Boolean).join(' ')}
      {...rest}
    >
      {children}
    </Component>
  )
})

export { ShepherdCard as Card }
export default ShepherdCard
