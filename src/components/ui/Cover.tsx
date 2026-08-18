import { cn } from '@/lib/cn'

interface Props {
  from: string
  to: string
  /** artwork URL; when absent the gradient shows through on its own */
  src?: string
  alt?: string
  className?: string
  rounded?: 'xs' | 'sm' | 'md'
  shadow?: boolean
  children?: React.ReactNode
}

const R = { xs: 'rounded-[4px]', sm: 'rounded-[8px]', md: 'rounded-[12px]' }

/**
 * Cover artwork.
 *
 * The gradient is not decoration — it sits underneath as the placeholder, so a
 * slow or failed image load degrades to a coloured tile rather than a black
 * hole. Locally loaded tracks have no artwork at all and keep the gradient.
 */
export function Cover({ from, to, src, alt, className, rounded = 'sm', shadow, children }: Props) {
  return (
    <div
      className={cn('relative overflow-hidden bg-(--surface-2)', R[rounded], className)}
      style={{ backgroundImage: `linear-gradient(145deg, ${from} 0%, ${to} 100%)` }}
    >
      {src && (
        <img
          src={src}
          alt={alt ?? ''}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}
      {shadow && <div className="pointer-events-none absolute inset-0 shadow-[0_8px_28px_rgba(0,0,0,0.5)]" />}
      {children}
    </div>
  )
}
