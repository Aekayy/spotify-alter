import { useEffect, useState } from 'react'
import { cn } from '@/lib/cn'

export type Section = [id: string, label: string]

/**
 * A rail down the side of the case study.
 *
 * It was a horizontal strip of chips, which did not read as navigation at all,
 * because a row of pills at the top of a section looks like filters. A fixed
 * vertical rail with a moving marker reads as a table of contents, which is
 * what it is.
 *
 * It appears while the case study is on screen and gets out of the way
 * elsewhere, so it never competes with the section the reader is actually in.
 * Below the large breakpoint it falls back to a horizontal strip, since a fixed
 * rail on a phone would cover the content.
 */
export function SectionNav({ sections }: { sections: Section[] }) {
  const [active, setActive] = useState(sections[0][0])
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const onScroll = () => {
      let current = sections[0][0]
      for (const [id] of sections) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top <= 160) current = id
      }
      setActive(current)

      const study = document.getElementById('case')
      if (study) {
        const r = study.getBoundingClientRect()
        setInView(r.top < window.innerHeight * 0.4 && r.bottom > window.innerHeight * 0.3)
      }
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [sections])

  const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })

  return (
    <>
      {/* fixed rail, large screens */}
      <nav
        aria-label="Case study sections"
        aria-hidden={!inView}
        className={cn(
          'fixed left-5 top-1/2 z-30 hidden -translate-y-1/2 xl:block',
          'transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)]',
          inView ? 'translate-x-0 opacity-100' : 'pointer-events-none -translate-x-4 opacity-0',
        )}
      >
        <p className="t-caption mb-3 pl-3 font-semibold uppercase tracking-[0.12em] text-(--ink-muted)">
          Case study
        </p>
        <ul className="border-l border-(--line)">
          {sections.map(([id, label]) => {
            const on = active === id
            return (
              <li key={id} className="relative">
                {on && <span aria-hidden="true" className="absolute -left-px top-0 h-full w-[2px] bg-(--accent)" />}
                <button
                  onClick={() => go(id)}
                  tabIndex={inView ? 0 : -1}
                  aria-current={on ? 'true' : undefined}
                  className={cn(
                    'block w-full py-[7px] pl-3 pr-4 text-left text-[13px] transition-colors',
                    on ? 'font-semibold text-(--ink)' : 'text-(--ink-muted) hover:text-(--ink)',
                  )}
                >
                  {label}
                </button>
              </li>
            )
          })}
        </ul>
      </nav>

      {/* inline strip, everything smaller */}
      <nav aria-label="Case study sections" className="mt-12 border-y border-(--line) py-3 xl:hidden">
        <ul className="no-scrollbar flex gap-1 overflow-x-auto">
          {sections.map(([id, label]) => (
            <li key={id}>
              <button
                onClick={() => go(id)}
                aria-current={active === id ? 'true' : undefined}
                className={cn(
                  'whitespace-nowrap rounded-[4px] px-3 py-2 text-[13px] font-medium transition-colors',
                  // The label on a green fill has its own token, because the
                  // green differs between themes and so does what reads on it.
                  active === id ? 'bg-(--accent) text-(--on-accent)' : 'text-(--ink-muted) hover:text-(--ink)',
                )}
              >
                {label}
              </button>
            </li>
          ))}
        </ul>
      </nav>
    </>
  )
}
