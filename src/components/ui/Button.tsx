import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/cn'

type Kind = 'primary' | 'outline' | 'ghost' | 'subtle'
type Size = 'sm' | 'md' | 'lg'

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  kind?: Kind
  size?: Size
  full?: boolean
  children: ReactNode
}

/**
 * Spotify's button rules, verbatim:
 *   primary  — solid green, BLACK label, heavy weight. One per view.
 *   outline  — 1px #7c7c7c, white label. Everything secondary.
 *   ghost    — no chrome, subdued label. Tertiary and destructive.
 * Press feedback is scale, not colour — 0.96 down, 1.04 up on hover.
 */
const KIND: Record<Kind, string> = {
  primary: 'bg-(--color-accent) text-(--color-text-onbrand) hover:bg-(--color-accent-hover) hover:scale-[1.04]',
  outline: 'border border-(--color-border-strong) text-white hover:border-white hover:scale-[1.04]',
  ghost: 'text-(--color-text-secondary) hover:text-white',
  subtle: 'bg-(--color-surface-control) text-white hover:bg-(--color-surface-hover)',
}

const SIZE: Record<Size, string> = {
  sm: 'h-8 px-4 text-[13px]',
  md: 'h-11 px-6 text-[14px]',
  lg: 'h-12 px-8 text-[15px]',
}

export function Button({ kind = 'primary', size = 'md', full, className, children, ...rest }: Props) {
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-(--radius-pill) font-bold',
        'transition-[transform,background-color,border-color,color] duration-150 ease-out',
        'active:scale-[0.96] disabled:pointer-events-none disabled:opacity-40',
        KIND[kind], SIZE[size], full && 'w-full', className,
      )}
      {...rest}
    >
      {children}
    </button>
  )
}

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string
  children: ReactNode
  active?: boolean
}

export function IconButton({ label, active, className, children, ...rest }: IconButtonProps) {
  return (
    <button
      aria-label={label}
      title={label}
      className={cn(
        'inline-grid place-items-center rounded-full transition-[color,transform] duration-150',
        'hover:scale-[1.06] active:scale-[0.94]',
        active ? 'text-(--color-accent)' : 'text-(--color-text-secondary) hover:text-white',
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  )
}
