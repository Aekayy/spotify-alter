import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/cn'

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  selected?: boolean
  children: ReactNode
}

/** Spotify filter chip: 32px pill, #2a2a2a unselected, green + black ink selected. */
export function Chip({ selected, className, children, ...rest }: Props) {
  return (
    <button
      aria-pressed={selected}
      className={cn(
        'inline-flex h-8 shrink-0 items-center gap-1.5 rounded-[--radius-pill] px-3.5',
        'text-[13px] font-medium transition-colors duration-150',
        selected
          ? 'bg-[--color-accent] text-[--color-text-onbrand]'
          : 'bg-[#2a2a2a] text-white hover:bg-[--color-surface-hover]',
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  )
}

/** Small subdued tag used on rows and cards, where Spotify uses the "E" marker. */
export function Tag({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn(
      'inline-flex items-center rounded-[3px] bg-[--color-black-400] px-1.5 py-[2px]',
      'text-[10px] font-bold uppercase tracking-[0.06em] text-[--color-text-secondary]',
      className,
    )}>
      {children}
    </span>
  )
}
