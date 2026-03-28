const STATE_STYLES = {
  '😔': {
    selectedBorder: 'border-shepherd-ember',
    selectedBg: 'bg-shepherd-ember/5',
    selectedCircle: 'bg-shepherd-ember/[0.12]',
    selectedText: 'text-shepherd-ember',
  },
  '😐': {
    selectedBorder: 'border-shepherd-amber',
    selectedBg: 'bg-shepherd-amber/[0.06]',
    selectedCircle: 'bg-shepherd-amber/[0.12]',
    selectedText: 'text-shepherd-amber',
  },
  '🙂': {
    selectedBorder: 'border-shepherd-sky',
    selectedBg: 'bg-shepherd-sky/[0.06]',
    selectedCircle: 'bg-shepherd-sky/[0.12]',
    selectedText: 'text-shepherd-sky',
  },
  '🌟': {
    selectedBorder: 'border-shepherd-moss',
    selectedBg: 'bg-shepherd-moss/[0.06]',
    selectedCircle: 'bg-shepherd-moss/[0.12]',
    selectedText: 'text-shepherd-moss',
  },
}

export function PulseEmoji({ emoji, label, sub, selected, onClick }) {
  const styles = STATE_STYLES[emoji] ?? STATE_STYLES['🙂']

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={[
        'flex flex-col items-center gap-3 rounded-[20px] border-2 px-4 py-7',
        'transition-all duration-200 cursor-pointer btn-press',
        'min-h-[140px]',
        selected
          ? [styles.selectedBorder, styles.selectedBg].join(' ')
          : 'border-shepherd-linen bg-shepherd-cream hover:border-shepherd-dust',
      ].join(' ')}
    >
      <span
        className={[
          'flex h-12 w-12 items-center justify-center rounded-full text-2xl',
          selected ? styles.selectedCircle : 'bg-shepherd-stone',
        ].join(' ')}
        aria-hidden
      >
        {emoji}
      </span>
      <span
        className={[
          'font-ui text-[14px] font-medium',
          selected ? styles.selectedText : 'text-shepherd-bark',
        ].join(' ')}
      >
        {label}
      </span>
      {sub && (
        <span className="font-body text-[11px] italic text-shepherd-dust">
          {sub}
        </span>
      )}
    </button>
  )
}

export default PulseEmoji
