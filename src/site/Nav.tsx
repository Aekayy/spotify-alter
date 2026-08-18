import { useEffect, useState } from 'react'
import { BRAND } from '@/brand'
import { SpotifyMark } from './SpotifyMark'
import { cn } from '@/lib/cn'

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
      'sticky top-0 z-40 bg-[#121212] transition-shadow duration-300',
      scrolled
        ? 'shadow-[0_1px_0_rgba(255,255,255,0.09),0_8px_24px_rgba(0,0,0,0.45)]'
        : 'shadow-none',
    )}>
      <div data-nav-band className="shell flex h-16 items-center justify-between">
        <a href="#top" className="flex items-center gap-2.5">
          <SpotifyMark size={26} />
          <span className="t-body font-semibold tracking-[-0.01em] text-white">
            {BRAND.host} <span className="text-[#1ed760]">{BRAND.feature}</span>
          </span>
        </a>
        <nav className="flex items-center gap-1 sm:gap-5">
          {LINKS.map(([id, label]) => (
            <button key={id} onClick={() => go(id)}
              className="btn btn-ghost hidden sm:inline-flex">{label}</button>
          ))}
          <button onClick={() => go('try')} className="btn btn-primary">Try it</button>
        </nav>
      </div>
    </header>
  )
}

