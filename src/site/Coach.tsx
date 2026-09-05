import { useCallback, useEffect, useState } from 'react'
import { cn } from '@/lib/cn'

/**
 * A coach mark: the small pointed card that explains a control the first time
 * somebody meets it, and then never appears again.
 *
 * Two of these exist on the page, and they are the same component because they
 * are the same problem. A search box on a one page site does not look like it
 * searches anything, and a two axis pad does not look like something you drag.
 * Both are worth one sentence, once.
 *
 * Storage is wrapped in try/catch and defaults to showing the hint.
 *
 * That default is the important half. This page ships as a single file that
 * people open from disk, and a file:// origin is opaque, so localStorage can
 * throw on read as well as on write in some browsers. If that happened and the
 * failure defaulted the other way, the hints would never appear at all in the
 * exact distribution most readers use. Showing a dismissible card twice is a
 * far smaller cost than never showing it.
 */

const PREFIX = 'alter-coach-'

function seen(key: string): boolean {
  try {
    return localStorage.getItem(PREFIX + key) === 'yes'
  } catch {
    return false
  }
}

function remember(key: string): void {
  try {
    localStorage.setItem(PREFIX + key, 'yes')
  } catch {
    /* private mode, opaque origin, storage disabled: the hint simply returns */
  }
}

/**
 * Whether a one time hint should be on screen, and the way to retire it.
 *
 * `delay` exists because a card that appears in the same frame as the page
 * reads as part of the layout rather than as a note about it. A beat of
 * nothing, then the card, and the eye goes to it.
 */
export function useOnce(key: string, delay = 900): [boolean, () => void] {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (seen(key)) return
    const t = window.setTimeout(() => setOpen(true), delay)
    return () => window.clearTimeout(t)
  }, [key, delay])

  const dismiss = useCallback(() => {
    setOpen(false)
    remember(key)
  }, [key])

  return [open, dismiss]
}

export function Coach({
  open, onDismiss, title, body, arrow = 'up', className = '', action,
}: {
  open: boolean
  onDismiss: () => void
  title: string
  body: string
  /** Which edge the little pointer sits on, so it aims at its control. */
  arrow?: 'up' | 'down' | 'none'
  className?: string
  action?: { label: string; onClick: () => void }
}) {
  // Escape closes it, the way it closes everything else that overlays.
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onDismiss() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onDismiss])

  if (!open) return null

  return (
    <div
      role="note"
      aria-live="polite"
      className={cn(
        'animate-rise z-50 w-[300px] rounded-(--radius-cards) bg-(--accent) p-4 text-(--on-accent)',
        'shadow-[0_8px_24px_rgba(0,0,0,0.5)]',
        className,
      )}
    >
      {arrow !== 'none' && (
        <span
          aria-hidden="true"
          className={cn(
            'absolute left-7 h-3 w-3 rotate-45 bg-(--accent)',
            arrow === 'up' ? '-top-1.5' : '-bottom-1.5',
          )}
        />
      )}

      <div className="flex items-start justify-between gap-3">
        <p className="t-body font-bold">{title}</p>
        <button
          onClick={onDismiss}
          aria-label="Dismiss this tip"
          className="-mr-1 -mt-1 shrink-0 rounded-(--radius-buttons) p-1 opacity-70 transition-opacity hover:opacity-100"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
          </svg>
        </button>
      </div>

      <p className="t-body-sm mt-1.5 opacity-90">{body}</p>

      <div className="mt-3 flex items-center gap-2">
        {action && (
          <button
            onClick={() => { action.onClick(); onDismiss() }}
            className="rounded-(--radius-buttons) bg-(--on-accent) px-3 py-1.5 text-[12px] font-bold text-(--accent)"
          >
            {action.label}
          </button>
        )}
        <button
          onClick={onDismiss}
          className="rounded-(--radius-buttons) px-3 py-1.5 text-[12px] font-bold underline underline-offset-2 opacity-80 transition-opacity hover:opacity-100"
        >
          Got it
        </button>
      </div>
    </div>
  )
}
