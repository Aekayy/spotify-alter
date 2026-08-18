import { useEffect, useState } from 'react'
import { cn } from '@/lib/cn'

export type Section = [id: string, label: string]

/**
 * In page navigation for the case study.
 *
 * It is long by design, so it needs a way in other than scrolling. The active
 * item is derived from scroll position rather than from clicks, so it stays
 * correct when the reader scrolls past a section themselves.
 */
export function SectionNav({ sections }: { sections: Section[] }) {
  const [active, setActive] = useState(sections[0][0])

  useEffect(() => {
    const onScroll = () => {
      let current = sections[0][0]
      for (const [id] of sections) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top <= 140) current = id
      }
      setActive(current)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [sections])

  return (
    <nav aria-label="Case study sections" className="mt-12 border-y border-[#282828] py-4">
      <ul className="no-scrollbar flex gap-2 overflow-x-auto">
        {sections.map(([id, label]) => (
          <li key={id}>
            <button
              onClick={() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })}
              aria-current={active === id ? 'true' : undefined}
              className={cn(
                'whitespace-nowrap rounded-[4px] px-3 py-2 text-[13px] font-medium transition-colors',
                active === id ? 'bg-[#1ed760] text-black' : 'bg-[#1a1a1a] text-[#a7a7a7] hover:text-white',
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
