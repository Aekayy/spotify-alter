import { cn } from '@/lib/cn'

interface Props {
  from: string
  to: string
  className?: string
  rounded?: 'xs' | 'sm' | 'md'
  shadow?: boolean
  children?: React.ReactNode
}

const R = { xs: 'rounded-[4px]', sm: 'rounded-[8px]', md: 'rounded-[12px]' }

/**
 * Cover art stand-in.
 *
 * Real covers are licensed imagery, so this repo renders a deterministic
 * two-stop gradient per track instead. In production this is an <img> fed by
 * the album art URL from the Web API.
 */
export function Cover({ from, to, className, rounded = 'sm', shadow, children }: Props) {
  return (
    <div
      className={cn('relative overflow-hidden bg-(--color-surface-control)', R[rounded], className)}
      style={{ backgroundImage: `linear-gradient(145deg, ${from} 0%, ${to} 100%)` }}
    >
      {shadow && <div className="pointer-events-none absolute inset-0 shadow-[0_8px_28px_rgba(0,0,0,0.5)]" />}
      {children}
    </div>
  )
}
