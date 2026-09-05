import { useEffect, useRef, useState } from 'react'
import { Breadcrumb } from './Breadcrumb'
import { Coach, useOnce } from './Coach'
import { searchSections, type Searchable } from './sections'
import { cn } from '@/lib/cn'

/**
 * Destinations only. Try it is deliberately absent from this list: it is the
 * filled pill at the end of the bar, and listing it here as well put the same
 * words on screen twice.
 */
const LINKS: [string, string][] = [
  ['case', 'Case study'],
  ['product', 'The product'],
  ['walkthrough', 'How it works'],
  ['artists', 'For artists'],
]

const MAX_RESULTS = 6

function scrollTo(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

/**
 * The global header, rebuilt to website.md.
 *
 * The reference specifies a full width black strip at 64px with a left
 * anchored search pill and right anchored account actions, and that is what
 * this is. Two things differ from the reference drawing, both decisions:
 *
 * 1. The reference puts a pair of circular browser style arrows at the far
 *    left. Those are back and forward for an app with real history. This page
 *    has none to walk, so a disabled pair would be decoration pretending to be
 *    a control. The breadcrumb takes that slot: same left chevron affordance,
 *    and it goes somewhere real.
 *
 * 2. It stays sticky rather than fixed. Fixed positioning took the bar out of
 *    the flow and put it over the content underneath, which is the bug this
 *    bar was rebuilt to avoid the first time.
 *
 * The search is real. It matches against every section and artefact on the
 * page including their synonyms, offers what it found as you type, and scrolls
 * to whichever you pick. The matching itself lives in sections.ts as pure
 * functions so it can be tested without rendering anything, and it is:
 * tools/search-test.mjs covers thirty queries.
 */
export function TopBar() {
  const [scrolled, setScrolled] = useState(false)
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const [cursor, setCursor] = useState(0)
  const boxRef = useRef<HTMLDivElement | null>(null)
  const inputRef = useRef<HTMLInputElement | null>(null)

  const [coachOpen, dismissCoach] = useOnce('search')

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // A click anywhere else puts the suggestions away. Pointerdown rather than
  // click, so the list is gone before whatever was clicked reacts.
  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      if (!boxRef.current?.contains(e.target as Node)) setOpen(false)
    }
    window.addEventListener('pointerdown', onDown)
    return () => window.removeEventListener('pointerdown', onDown)
  }, [open])

  const hits = searchSections(q).slice(0, MAX_RESULTS)

  const choose = (item: Searchable) => {
    scrollTo(item.id)
    setOpen(false)
    setQ(item.label)
    inputRef.current?.blur()
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const pick = hits[cursor] ?? hits[0]
    if (pick) choose(pick.item)
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') { setOpen(false); return }
    if (!hits.length) return
    if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true); setCursor((c) => (c + 1) % hits.length) }
    if (e.key === 'ArrowUp') { e.preventDefault(); setOpen(true); setCursor((c) => (c - 1 + hits.length) % hits.length) }
  }

  return (
    <header
      className={cn(
        'sticky top-0 z-40 bg-(--page) transition-shadow duration-300',
        scrolled ? 'shadow-[0_4px_16px_rgba(0,0,0,0.6)]' : 'shadow-none',
      )}
    >
      <div data-nav-band className="flex h-16 items-center gap-3 px-3 sm:gap-4 sm:px-4">
        <Breadcrumb />

        {/* The search pill. 500px radius per the reference, which on a 40px
            field is a true pill rather than a rounded rectangle. */}
        <div ref={boxRef} className="relative hidden min-w-0 flex-1 md:block">
          <form onSubmit={submit} role="search">
            <span aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-(--ink)">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
                <path d="M16.5 16.5L21 21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </span>
            <input
              ref={inputRef}
              value={q}
              onChange={(e) => { setQ(e.target.value); setOpen(true); setCursor(0) }}
              onFocus={() => { if (q) setOpen(true); if (coachOpen) dismissCoach() }}
              onKeyDown={onKeyDown}
              role="combobox"
              aria-expanded={open && q.trim().length > 0}
              aria-controls="site-search-results"
              aria-autocomplete="list"
              aria-label="Search this page"
              placeholder="Search this case study"
              className="field max-w-[420px]"
            />
          </form>

          {open && q.trim().length > 0 && (
            <div
              id="site-search-results"
              role="listbox"
              aria-label="Search results"
              className="absolute left-0 top-[calc(100%+8px)] z-50 w-full max-w-[420px] overflow-hidden
                         rounded-(--radius-cards) bg-(--surface-2) py-1.5 shadow-[0_8px_24px_rgba(0,0,0,0.5)]"
            >
              {hits.length === 0 ? (
                <p className="t-body-sm px-4 py-3 text-(--ink-muted)">
                  Nothing on this page matches that. Try a section name such as design system.
                </p>
              ) : (
                hits.map((h, i) => (
                  <button
                    key={h.item.id}
                    role="option"
                    aria-selected={i === cursor}
                    onPointerEnter={() => setCursor(i)}
                    onClick={() => choose(h.item)}
                    className={cn(
                      'flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors',
                      i === cursor ? 'bg-(--surface-3)' : 'hover:bg-(--surface-3)',
                    )}
                  >
                    <span aria-hidden="true" className={cn('shrink-0', i === cursor ? 'text-(--accent)' : 'text-(--ink-muted)')}>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
                        <path d="M12 4v13M6 12l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="t-body block truncate font-semibold text-(--ink)">{h.item.label}</span>
                      <span className="t-caption block truncate text-(--ink-muted)">{h.item.group}</span>
                    </span>
                    <span className="t-caption shrink-0 text-(--ink-muted)">Jump</span>
                  </button>
                ))
              )}
            </div>
          )}

          <Coach
            open={coachOpen}
            onDismiss={dismissCoach}
            title="This box searches the page"
            body="Type any section name, such as design system or task flow, and the page scrolls straight to it."
            arrow="up"
            className="absolute left-0 top-[calc(100%+10px)]"
            action={{
              label: 'Show me',
              onClick: () => { setQ('Design system'); setOpen(true); inputRef.current?.focus() },
            }}
          />
        </div>

        <nav aria-label="Sections" className="ml-auto flex shrink-0 items-center gap-0 lg:gap-1">
          {LINKS.map(([id, label]) => (
            <button
              key={id}
              onClick={() => scrollTo(id)}
              className="btn btn-ghost hidden xl:inline-flex"
            >
              {label}
            </button>
          ))}
          {/* The white pill. The reference is firm that the primary action on
              this shell is never coloured, so the green is left to the play
              button on the floor bar where it means something. */}
          <button onClick={() => scrollTo('try')} className="btn btn-invert">
            Try it
          </button>
        </nav>
      </div>
    </header>
  )
}
