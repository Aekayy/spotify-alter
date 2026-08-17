import { useEffect, useState } from 'react'
import { BRAND } from '@/brand'
import { cn } from '@/lib/cn'

function Waveform() {
  const bars = [7, 13, 20, 11, 17, 9, 14]
  return (
    <span className="flex h-5 items-center gap-[2px]" aria-hidden="true">
      {bars.map((h, i) => <span key={i} className="w-[2px] rounded-[1px] bg-white" style={{ height: h }} />)}
    </span>
  )
}

/**
 * The hero card carries its own navigation, so this one stays out of the way
 * until the hero has scrolled past, then drops in solid. Without that the page
 * would show two navigation bars stacked on top of each other at rest.
 */
export function Nav() {
  const [shown, setShown] = useState(false)

  useEffect(() => {
    const onScroll = () => setShown(window.scrollY > 520)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-40 bg-[#121212] transition-transform duration-300',
        shown ? 'translate-y-0' : '-translate-y-full',
      )}
      aria-hidden={!shown}
    >
      <div className="shell flex h-16 items-center justify-between">
        <a href="#top" className="flex items-center gap-2.5">
          <Waveform />
          <span className="t-body font-semibold tracking-[-0.01em] text-white">
            {BRAND.host} <span className="text-[#1ed760]">{BRAND.feature}</span>
          </span>
        </a>
        <div className="flex items-center gap-2 sm:gap-3">
          <button onClick={() => go('how')} className="btn btn-ghost hidden sm:inline-flex">How it works</button>
          <button onClick={() => go('try')} className="btn btn-primary">Try it free</button>
          <button onClick={() => go('artists')} className="btn btn-ghost hidden sm:inline-flex">For artists</button>
        </div>
      </div>
    </header>
  )
}

export function Banner({ onDismiss }: { onDismiss: () => void }) {
  return (
    <div className="relative bg-[#121212] px-4 py-1 text-center">
      <p className="t-body-sm text-white">
        <span className="mr-2 inline-block h-[7px] w-[7px] -translate-y-px rounded-full bg-[#1ed760] align-middle" />
        Rolling out to Premium listeners this year.{' '}
        <a href="#try" className="link-signal">Hear it first</a>
      </p>
      <button onClick={onDismiss} aria-label="Close"
        className="absolute right-2 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center text-[#a7a7a7] transition-colors hover:text-white">
        ✕
      </button>
    </div>
  )
}
