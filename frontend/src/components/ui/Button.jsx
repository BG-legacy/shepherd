import { forwardRef } from 'react'

const variantClasses = {
  primary:
    'bg-shepherd-deep text-shepherd-gold-p hover:bg-shepherd-bark active:bg-shepherd-deep',
  secondary:
    'border border-shepherd-linen bg-transparent text-shepherd-brown hover:border-shepherd-gold hover:text-shepherd-gold-d active:bg-shepherd-gold-g',
  ghost:
    'bg-transparent text-shepherd-brown hover:bg-shepherd-stone active:bg-shepherd-linen',
  danger:
    'border border-shepherd-ember/30 bg-transparent text-shepherd-ember hover:bg-shepherd-ember/[0.06] active:bg-shepherd-ember/10',
  gold:
    'bg-shepherd-gold text-shepherd-deep hover:bg-shepherd-gold-d active:bg-shepherd-gold',
}

const sizeClasses = {
  sm: 'min-h-9 px-4 py-1.5 text-[13px]',
  md: 'min-h-11 px-5 py-2.5 text-[14px]',
  lg: 'min-h-[52px] px-6 py-[18px] text-[15px] sm:text-base',
}

export const ShepherdButton = forwardRef(function ShepherdButton({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  fullWidth = false,
  children,
  className = '',
  type = 'button',
  ...rest
}, ref) {
  const isDisabled = disabled || loading

  return (
    <button
      ref={ref}
      type={type}
      disabled={isDisabled}
      className={[
        'font-ui inline-flex items-center justify-center gap-2 rounded-[100px] font-medium transition-all duration-200 btn-press',
        'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-shepherd-gold',
        variantClasses[variant] ?? variantClasses.primary,
        sizeClasses[size] ?? sizeClasses.md,
        fullWidth ? 'w-full' : '',
        isDisabled ? 'cursor-not-allowed opacity-40' : 'cursor-pointer',
        className,
      ].filter(Boolean).join(' ')}
      {...rest}
    >
      {loading ? (
        <span className="inline-flex items-center justify-center gap-2">
          <span
            className="breathing inline-block h-2 w-2 shrink-0 rounded-full bg-shepherd-gold"
            aria-hidden
          />
          {children}
        </span>
      ) : (
        children
      )}
    </button>
  )
})

export { ShepherdButton as Button }
export default ShepherdButton
