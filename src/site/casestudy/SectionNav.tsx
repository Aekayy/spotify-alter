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

  useEffect(() => {
    const onScroll = () => {
      let current = sections[0][0]
      for (const [id] of sections) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top <= 160) current = id
      }
      setActive(current)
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

  /*
   * One strip, at every width.
   *
   * There used to be a second copy of this: a fixed rail pinned to the left
   * edge of the viewport that faded in while the case study was on screen.
   * It made sense on a centred page with empty margins. It does not make sense
   * now, because the left edge of the viewport is the library rail, and the
   * two sat on top of each other. Two navigations in the same place, one of
   * them appearing and disappearing on scroll, is worse than either alone.
   *
   * The rail already lists all five artefacts and highlights the one you are
   * in, so nothing was lost by deleting the fixed copy. This strip stays
   * because it sits inside the case study itself, where it reads as that
   * section's own contents rather than as site navigation.
   */
  return (
    <nav
      aria-label="Case study sections"
      className="sticky top-[72px] z-20 -mx-1 mt-12 border-y border-(--line) bg-(--surface)/95 px-1 py-3 backdrop-blur"
    >
      <ul className="no-scrollbar flex gap-1 overflow-x-auto">
        {sections.map(([id, label]) => (
          <li key={id}>
            <button
              onClick={() => go(id)}
              aria-current={active === id ? 'true' : undefined}
              className={cn(
                'whitespace-nowrap rounded-(--radius-buttons) px-3.5 py-2 text-[13px] font-bold transition-colors',
                // The label on a green fill has its own token, because what
                // reads on the accent is not the same as what reads on a panel.
                active === id
                  ? 'bg-(--accent) text-(--on-accent)'
                  : 'text-(--ink-muted) hover:bg-(--surface-2) hover:text-(--ink)',
              )}
            >
              {label}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  )
}
