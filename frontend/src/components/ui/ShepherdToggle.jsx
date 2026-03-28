export function ShepherdToggle({ checked, onChange, label, description, className = '' }) {
  return (
    <label className={['flex items-center gap-3 cursor-pointer select-none', className].join(' ')}>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange?.(!checked)}
        className={[
          'relative inline-flex h-[22px] w-10 shrink-0 rounded-full transition-colors duration-200 cursor-pointer',
          checked ? 'bg-shepherd-gold' : 'bg-shepherd-linen',
        ].join(' ')}
      >
        <span
          className={[
            'absolute top-0.5 left-0.5 h-[18px] w-[18px] rounded-full bg-white shadow-sm',
            'transition-transform duration-200',
            checked ? 'translate-x-[18px]' : 'translate-x-0',
          ].join(' ')}
        />
      </button>
      {(label || description) && (
        <span className="flex flex-col">
          {label && (
            <span className="font-ui text-[14px] font-medium text-shepherd-deep">{label}</span>
          )}
          {description && (
            <span className="font-body text-[12px] italic text-shepherd-brown">{description}</span>
          )}
        </span>
      )}
    </label>
  )
}

export default ShepherdToggle
