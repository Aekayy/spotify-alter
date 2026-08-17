import { useEffect, useState } from 'react'
import { BRAND } from '@/brand'
import { Button } from '@/components/ui/Button'
import { Sparkle } from '@/components/Icons'
import { cn } from '@/lib/cn'

const LINKS = [
  ['#try', 'Try it'],
  ['#how', 'How it works'],
  ['#artists', 'For artists'],
] as const

/** Transparent over the hero, solidifies to the page black on scroll. */
export function Nav() {
  const [solid, setSolid] = useState(false)

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className={cn(
      'fixed inset-x-0 top-0 z-40 transition-colors duration-300',
      solid ? 'bg-(--color-black-900)/95 backdrop-blur-md' : 'bg-transparent',
    )}>
      <div className="shell flex h-16 items-center justify-between">
        <a href="#top" className="flex items-center gap-2.5">
          <span className="grid h-7 w-7 place-items-center rounded-full bg-(--color-accent) text-black">
            <Sparkle size={16} />
          </span>
          <span className="text-[17px] font-bold tracking-[-0.01em]">
            {BRAND.host}<span className="text-(--color-accent)"> {BRAND.feature}</span>
          </span>
        </a>

        <nav className="flex items-center gap-1 sm:gap-6">
          {LINKS.map(([href, label]) => (
            <a key={href} href={href}
              className="hidden text-[14px] text-(--color-text-secondary) transition-colors hover:text-white sm:block">
              {label}
            </a>
          ))}
          <Button
            kind="primary" size="sm" className="ml-2"
            onClick={() => document.getElementById('try')?.scrollIntoView({ behavior: 'smooth' })}
          >
            Try it now
          </Button>
        </nav>
      </div>
    </header>
  )
}

export function Banner({ onDismiss }: { onDismiss: () => void }) {
  return (
    <div className="relative z-50 bg-(--color-black-800) px-4 py-1.5 text-center">
      <p className="text-[13px] text-white">
        <span className="mr-2 inline-block h-1.5 w-1.5 -translate-y-px rounded-full bg-(--color-accent) align-middle" />
        Rolling out to Premium listeners this year.{' '}
        <a href="#try" className="underline decoration-(--color-text-disabled) underline-offset-2 hover:decoration-white">
          Hear it first
        </a>
      </p>
      <button onClick={onDismiss} aria-label="Dismiss"
        className="absolute right-3 top-1/2 -translate-y-1/2 text-(--color-text-secondary) transition-colors hover:text-white">
        ✕
      </button>
    </div>
  )
}
