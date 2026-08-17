import { useEffect, useState } from 'react'
import { BRAND } from '@/brand'
import { cn } from '@/lib/cn'

/** Waveform mark, per the reference's wordmark + waveform pairing. */
function Waveform() {
  const bars = [7, 13, 20, 11, 17, 9, 14]
  return (
    <span className="flex h-5 items-center gap-[2px]" aria-hidden="true">
      {bars.map((h, i) => (
        <span key={i} className="w-[2px] rounded-[1px] bg-white" style={{ height: h }} />
      ))}
    </span>
  )
}

/** Transparent over the hero, solid #121212 on scroll. */
export function Nav() {
  const [solid, setSolid] = useState(false)
  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 32)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })

  return (
    <header className={cn(
      'fixed inset-x-0 top-0 z-40 transition-colors duration-300',
      solid ? 'bg-[#121212]' : 'bg-transparent',
    )}>
      <div className="shell flex h-16 items-center justify-between">
        <a href="#top" className="flex items-center gap-2.5">
          <Waveform />
          <span className="text-[17px] font-semibold tracking-[-0.01em] text-white">
            {BRAND.host} <span className="text-[#1ed760]">{BRAND.feature}</span>
          </span>
        </a>

        <div className="flex items-center gap-4 sm:gap-6">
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
    <div className="relative z-50 bg-[#121212] px-4 py-1 text-center">
      <p className="t-body-sm text-white">
        <span className="mr-2 inline-block h-[7px] w-[7px] -translate-y-px rounded-full bg-[#1ed760] align-middle" />
        Rolling out to Premium listeners this year.{' '}
        <a href="#try" className="link-signal">Hear it first</a>
      </p>
      <button onClick={onDismiss} aria-label="Close"
        className="absolute right-4 top-1/2 -translate-y-1/2 text-[#a7a7a7] transition-colors hover:text-white">
        ✕
      </button>
    </div>
  )
}
