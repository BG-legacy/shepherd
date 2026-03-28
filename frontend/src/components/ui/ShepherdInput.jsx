import { forwardRef, useState } from 'react'

export const ShepherdInput = forwardRef(function ShepherdInput({
  type = 'text',
  label,
  hint,
  error,
  className = '',
  inputClassName = '',
  prefix,
  ...rest
}, ref) {
  return (
    <div className={className}>
      {label && (
        <label className="mb-2 block font-ui text-[14px] font-medium text-shepherd-deep">
          {label}
        </label>
      )}
      <div
        className={[
          'flex items-center gap-2.5 rounded-[14px] border bg-shepherd-mist px-5 py-4',
          'transition-colors duration-200',
          error
            ? 'border-shepherd-ember'
            : 'border-shepherd-linen focus-within:border-shepherd-gold/40',
        ].join(' ')}
      >
        {prefix && (
          <>
            <span className="font-ui text-[14px] text-shepherd-bark">{prefix}</span>
            <span className="h-5 w-px bg-shepherd-linen" aria-hidden />
          </>
        )}
        <input
          ref={ref}
          type={type}
          className={[
            'flex-1 bg-transparent font-ui text-base text-shepherd-deep',
            'placeholder:text-shepherd-dust outline-none',
            inputClassName,
          ].join(' ')}
          {...rest}
        />
      </div>
      {hint && !error && (
        <p className="mt-1.5 font-body text-[11px] italic text-shepherd-dust">{hint}</p>
      )}
      {error && (
        <p className="mt-1.5 font-ui text-[12px] text-shepherd-ember" role="alert">{error}</p>
      )}
    </div>
  )
})

export const ShepherdTextarea = forwardRef(function ShepherdTextarea({
  label,
  hint,
  error,
  className = '',
  ...rest
}, ref) {
  return (
    <div className={className}>
      {label && (
        <label className="mb-2 block font-body text-[13px] italic text-shepherd-brown">
          {label}
        </label>
      )}
      <textarea
        ref={ref}
        className={[
          'w-full rounded-2xl border bg-shepherd-mist px-4 py-3.5',
          'font-body text-[14px] text-shepherd-deep leading-relaxed',
          'placeholder:font-body placeholder:italic placeholder:text-shepherd-dust',
          'outline-none resize-none transition-colors duration-200',
          error
            ? 'border-shepherd-ember'
            : 'border-shepherd-linen focus:border-shepherd-gold/40',
        ].join(' ')}
        style={{ minHeight: '72px' }}
        {...rest}
      />
      {hint && !error && (
        <p className="mt-1.5 font-body text-[11px] italic text-shepherd-dust">{hint}</p>
      )}
      {error && (
        <p className="mt-1.5 font-ui text-[12px] text-shepherd-ember" role="alert">{error}</p>
      )}
    </div>
  )
})

export const ShepherdOTPInput = forwardRef(function ShepherdOTPInput({
  length = 6,
  value = '',
  onChange,
  onComplete,
  className = '',
}, ref) {
  const [focused, setFocused] = useState(0)
  const digits = value.split('').concat(Array(length - value.length).fill(''))

  const handleChange = (index, char) => {
    if (!/^\d?$/.test(char)) return
    const newDigits = [...digits]
    newDigits[index] = char
    const newValue = newDigits.join('').slice(0, length)
    onChange?.(newValue)

    if (char && index < length - 1) {
      setFocused(index + 1)
      const next = document.querySelector(`[data-otp-index="${index + 1}"]`)
      next?.focus()
    }
    if (newValue.length === length) {
      onComplete?.(newValue)
    }
  }

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      setFocused(index - 1)
      const prev = document.querySelector(`[data-otp-index="${index - 1}"]`)
      prev?.focus()
      handleChange(index - 1, '')
    }
  }

  const handlePaste = (e) => {
    e.preventDefault()
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, length)
    onChange?.(pasted)
    if (pasted.length === length) {
      onComplete?.(pasted)
    }
  }

  return (
    <div className={['flex gap-2.5 justify-center', className].join(' ')} ref={ref}>
      {digits.map((digit, i) => (
        <input
          key={i}
          data-otp-index={i}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={digit}
          onFocus={() => setFocused(i)}
          onChange={e => handleChange(i, e.target.value)}
          onKeyDown={e => handleKeyDown(i, e)}
          onPaste={handlePaste}
          autoFocus={i === 0}
          className={[
            'h-14 w-12 rounded-[10px] border bg-shepherd-mist text-center',
            'font-ui text-2xl font-medium text-shepherd-deep',
            'outline-none transition-colors duration-200',
            digit
              ? 'border-shepherd-gold/30'
              : focused === i
                ? 'border-shepherd-gold'
                : 'border-shepherd-linen',
          ].join(' ')}
        />
      ))}
    </div>
  )
})

export default ShepherdInput
