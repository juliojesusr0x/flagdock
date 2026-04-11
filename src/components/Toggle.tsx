import clsx from 'clsx'

type ToggleProps = {
  id: string
  checked: boolean
  onChange: (next: boolean) => void
  'aria-label'?: string
  disabled?: boolean
}

export function Toggle({
  id,
  checked,
  onChange,
  'aria-label': ariaLabel,
  disabled,
}: ToggleProps) {
  return (
    <button
      type="button"
      id={id}
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={() => !disabled && onChange(!checked)}
      className={clsx(
        'relative h-7 w-12 shrink-0 rounded-full border transition-colors',
        checked
          ? 'border-emerald-500 bg-emerald-600/40'
          : 'border-slate-600 bg-slate-800',
        disabled && 'opacity-50',
      )}
    >
      <span
        className={clsx(
          'absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all',
          checked ? 'left-[26px]' : 'left-0.5',
        )}
        aria-hidden
      />
    </button>
  )
}
