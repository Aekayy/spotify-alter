import type { Rendering } from '@/store/PlayerProvider'
import { cn } from '@/lib/cn'

interface Props {
  value: Rendering
  onChange: (r: Rendering) => void
  disabled?: boolean
}

/**
 * The A/B switch. This is the component the whole product argument rests on:
 * the original is always one tap away, which is what makes customisation feel
 * like a personal layer rather than a replacement.
 */
export function OriginalOrYours({ value, onChange, disabled }: Props) {
  return (
    <div
      role="radiogroup"
      aria-label="Choose which version plays"
      className={cn(
        'grid grid-cols-2 gap-1 rounded-(--radius-pill) bg-(--color-surface-control) p-1',
        disabled && 'pointer-events-none opacity-40',
      )}
    >
      {(['original', 'yours'] as const).map((k) => {
        const on = value === k
        return (
          <button
            key={k}
            role="radio"
            aria-checked={on}
            onClick={() => onChange(k)}
            className={cn(
              'h-9 rounded-(--radius-pill) text-[13px] font-bold transition-colors duration-150',
              on ? 'bg-(--color-accent) text-(--color-text-onbrand)' : 'text-(--color-text-secondary) hover:text-white',
            )}
          >
            {k === 'original' ? 'Original' : 'Yours'}
          </button>
        )
      })}
    </div>
  )
}
