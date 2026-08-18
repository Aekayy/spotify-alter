import { useEffect, useState } from 'react'
import { BRAND } from '@/brand'
import { SpotifyMark } from './SpotifyMark'
import { cn } from '@/lib/cn'
import { ThemeToggle } from './ThemeToggle'

/**
 * Destinations only. Try it is deliberately absent: it is the call to action
 * at the end of the bar, and listing it here as well put the same words on
 * screen twice.
 */
const LINKS: [string, string][] = [
  ['case', 'Case study'],
  ['product', 'The product'],
  ['walkthrough', 'How it works'],
  ['artists', 'For artists'],
]

/**
 * The bar sits in its own band above the hero rather than floating over it.
 *
 * It used to be fixed and transparent, which put the wordmark and the links on
 * top of the hero photograph: legibility depended on whichever slide happened
 * to be showing, and the hero needed a slab of dead top padding to keep the
 * headline clear of it. Sticky gives the bar real height in the flow, so it
 * reads as a separate band, and still follows the page down on scroll. The
 * hairline underneath only appears once there is content behind it.
 */
export function Nav() {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })

  return (
    <header className={cn(
      'sticky top-0 z-40 border-b bg-(--page) transition-[border-color,box-shadow] duration-300',
      scrolled
        ? 'border-(--line) shadow-[0_6px_20px_rgba(0,0,0,0.10)]'
        : 'border-transparent shadow-none',
    )}>
      <div data-nav-band className="shell flex h-16 items-center justify-between gap-3">
        <a href="#top" className="flex min-w-0 items-center gap-2.5">
          <SpotifyMark size={26} />
          <span className="t-body truncate font-semibold tracking-[-0.01em] text-(--ink)">
            {BRAND.host} <span className="text-(--accent-ink)">{BRAND.feature}</span>
          </span>
        </a>
        <nav className="flex shrink-0 items-center gap-1 lg:gap-4">
          {/* The destinations only appear once there is room for all of them.
              Below that the page is short enough to scroll, and the two
              controls that remain are the ones with nowhere else to live. */}
          {LINKS.map(([id, label]) => (
            <button key={id} onClick={() => go(id)}
              className="btn btn-ghost hidden lg:inline-flex">{label}</button>
          ))}
          <ThemeToggle />
          <button onClick={() => go('try')} className="btn btn-primary">Try it</button>
        </nav>
      </div>
    </header>
  )
}

