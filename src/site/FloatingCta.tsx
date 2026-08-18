import { useEffect, useState } from 'react'
import { Sliders } from '@/components/Icons'
import { cn } from '@/lib/cn'

/**
 * A standing invitation to go and play with the thing.
 *
 * Hides itself once the demo is on screen, because at that point it is
 * pointing at something the reader is already looking at. Also hides under
 * reduced motion preferences and on small screens, where it would cover
 * content rather than sit beside it.
 */
export function FloatingCta() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const target = document.getElementById('try')
    const onScroll = () => {
      const past = window.scrollY > 420
      const rect = target?.getBoundingClientRect()
      const demoOnScreen = rect ? rect.top < window.innerHeight * 0.8 && rect.bottom > 0 : false
      setVisible(past && !demoOnScreen)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  return (
    <button
      onClick={() => document.getElementById('try')?.scrollIntoView({ behavior: 'smooth' })}
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
      className={cn(
        'fixed right-5 top-1/2 z-40 hidden -translate-y-1/2 items-center gap-3 rounded-[4px]',
        'bg-[#1ed760] px-4 py-4 text-left text-[#121212] shadow-[0_10px_30px_rgba(0,0,0,0.45)]',
        'transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] lg:flex',
        visible ? 'translate-x-0 opacity-100' : 'pointer-events-none translate-x-6 opacity-0',
      )}
      style={{ writingMode: 'horizontal-tb', maxWidth: 172 }}
    >
      <Sliders size={22} className="shrink-0" />
      <span className="t-body-sm font-bold leading-tight">Try the tool for yourself</span>
    </button>
  )
}
