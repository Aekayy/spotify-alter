import { useEffect, useState } from 'react'
import { BRAND } from '@/brand'
import { SpotifyMark } from './SpotifyMark'
import { cn } from '@/lib/cn'

const LINKS: [string, string][] = [
  ['case', 'Case study'],
  ['try', 'Try it'],
  ['how', 'How it works'],
  ['artists', 'For artists'],
]

/** Always present, translucent over the hero, solid once the page scrolls. */
export function Nav() {
  const [solid, setSolid] = useState(false)

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 20)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })

  return (
    <header className={cn(
      'fixed inset-x-0 top-0 z-40 transition-colors duration-300',
      solid ? 'bg-[#121212]/95 backdrop-blur-md' : 'bg-transparent',
    )}>
      <div className="shell flex h-16 items-center justify-between">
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
          <button onClick={() => go('try')} className="btn btn-primary sm:hidden">Try it</button>
        </nav>
      </div>
    </header>
  )
}

export function Banner({ onDismiss }: { onDismiss: () => void }) {
  return (
    <div className="relative bg-[#121212] px-4 py-1 text-center">
      <p className="t-body-sm text-white">
        <span className="mr-2 inline-block h-[7px] w-[7px] -translate-y-px rounded-full bg-[#1ed760] align-middle" />
        Coming to Premium this year.{' '}
        <a href="#try" className="link-signal">Hear it first</a>
      </p>
      <button onClick={onDismiss} aria-label="Close"
        className="absolute right-2 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center text-[#a7a7a7] transition-colors hover:text-white">
        ✕
      </button>
    </div>
  )
}
