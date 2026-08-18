import { useEffect, type ReactNode } from 'react'
import { cn } from '@/lib/cn'

interface Props {
  open: boolean
  onClose: () => void
  title?: string
  children: ReactNode
  /** desktop renders as a centred dialog rather than a bottom sheet */
  className?: string
}

export function Sheet({ open, onClose, title, children, className }: Props) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center md:items-center">
      <button
        aria-label="Close"
        onClick={onClose}
        className="absolute inset-0 animate-fade bg-black/70 backdrop-blur-[2px]"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={cn(
          'animate-sheet relative w-full max-w-[520px] rounded-t-[16px] bg-(--color-surface-sheet)',
          'md:animate-rise md:rounded-[12px] md:shadow-[0_24px_64px_rgba(0,0,0,0.6)]',
          'max-h-[92dvh] overflow-y-auto scroll-y',
          className,
        )}
      >
        <div className="sticky top-0 z-10 flex items-center justify-center bg-(--color-surface-sheet) pt-2.5 md:hidden">
          <div className="h-1 w-9 rounded-full bg-(--color-black-300)" />
        </div>
        {children}
      </div>
    </div>
  )
}
