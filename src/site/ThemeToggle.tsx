import { useEffect, useState } from 'react'
import { applyTheme, readTheme, storeTheme, type Theme } from './theme'

/**
 * Switches the page between light and dark.
 *
 * A single button rather than a pair of radio buttons or a sliding switch: at
 * two states, the control that reads fastest is one that names the thing it
 * will do. The icon shows the destination, and the label says it outright for
 * anyone using a screen reader, where a bare sun or moon is ambiguous.
 */
export function ThemeToggle({ className = '' }: { className?: string }) {
  const [theme, setTheme] = useState<Theme>('light')

  useEffect(() => {
    const t = readTheme()
    setTheme(t)
    applyTheme(t)
  }, [])

  const flip = () => {
    const next: Theme = theme === 'light' ? 'dark' : 'light'
    setTheme(next)
    applyTheme(next)
    storeTheme(next)
  }

  const goingDark = theme === 'light'

  return (
    <button
      onClick={flip}
      aria-label={goingDark ? 'Switch to dark mode' : 'Switch to light mode'}
      title={goingDark ? 'Switch to dark mode' : 'Switch to light mode'}
      className={`grid h-11 w-11 shrink-0 place-items-center rounded-[4px] border border-(--line)
                  bg-(--surface) text-(--ink) transition-colors hover:bg-(--surface-2) ${className}`}
    >
      {goingDark ? (
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"
                stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
        </svg>
      ) : (
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="4.2" stroke="currentColor" strokeWidth="1.8" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <line key={deg} x1="12" y1="1.6" x2="12" y2="4"
                  stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"
                  transform={`rotate(${deg} 12 12)`} />
          ))}
        </svg>
      )}
    </button>
  )
}
