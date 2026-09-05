import { useEffect, useState } from 'react'
import { cn } from '@/lib/cn'

/**
 * The left rail, built to the reference's Sidebar Library Panel spec.
 *
 * website.md describes a 340px carbon column holding a navigation group, a
 * "Your Library" list, and two graphite prompt cards with white pill buttons
 * at the foot. The shape is taken verbatim. What fills it is this site's own
 * contents, because a library rail on a one page case study that listed
 * playlists would be a picture of a sidebar rather than a sidebar.
 *
 * So the library is the work: the five research artefacts and the four
 * product surfaces, each a row that scrolls the main column to that section.
 * The rail is the table of contents the long scroll never had, and it is the
 * only navigation on the left edge now that the case study's own fixed rail
 * has gone.
 */

type Row = { id: string; title: string; kind: string; from: string; to: string }

const NAV: [string, string][] = [
  ['top', 'Home'],
  ['try', 'Try it'],
]

const PROCESS: Row[] = [
  { id: 'case-research', title: 'Research and affinity map', kind: 'Artefact', from: 'var(--amber-bg)', to: 'var(--amber-line)' },
  { id: 'case-journey', title: 'User journey', kind: 'Artefact', from: 'var(--teal-bg)', to: 'var(--teal-line)' },
  { id: 'case-ia', title: 'Information architecture', kind: 'Artefact', from: 'var(--violet-bg)', to: 'var(--violet-line)' },
  { id: 'case-flow', title: 'Task flow', kind: 'Artefact', from: 'var(--pink-bg)', to: 'var(--pink-line)' },
  { id: 'case-system', title: 'Design system', kind: 'Artefact', from: 'var(--green-bg)', to: 'var(--green-line)' },
]

const SURFACES: Row[] = [
  { id: 'in-app', title: 'In the app', kind: 'Surface', from: 'var(--violet-bg)', to: 'var(--violet-line)' },
  { id: 'desktop', title: 'On the desktop', kind: 'Surface', from: 'var(--teal-bg)', to: 'var(--teal-line)' },
  { id: 'carplay', title: 'In the car', kind: 'Surface', from: 'var(--green-bg)', to: 'var(--green-line)' },
  { id: 'around', title: 'Around the world', kind: 'Surface', from: 'var(--amber-bg)', to: 'var(--amber-line)' },
  { id: 'library', title: 'Your versions', kind: 'Surface', from: 'var(--pink-bg)', to: 'var(--pink-line)' },
]

const WATCHED = [...NAV.map(([id]) => id), ...PROCESS.map((r) => r.id), ...SURFACES.map((r) => r.id)]

function go(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
}

/**
 * Which of the watched sections the reader is currently in.
 *
 * The reading line is a fraction of the viewport, not a fixed pixel count.
 * A hardcoded line has bitten this project before: it was set at 140px, a
 * heading landed at 144, and the four pixel miss meant the section above stayed
 * marked as current all the way down the next one. Thirty five per cent of the
 * viewport is roughly where the eye sits, and it scales with the window instead
 * of assuming one.
 *
 * The last section whose top has passed the line wins. Sections are read in
 * document order at measure time rather than trusting the order of the arrays
 * above, so adding an id in the wrong place cannot silently break the ordering.
 */
function useActiveSection(ids: string[]): string {
  const [active, setActive] = useState(ids[0])

  useEffect(() => {
    let frame = 0
    const measure = () => {
      frame = 0
      const line = window.innerHeight * 0.35
      let best: string | null = null
      let bestTop = -Infinity
      let firstId: string | null = null
      let firstTop = Infinity

      for (const id of ids) {
        const el = document.getElementById(id)
        if (!el) continue
        const top = el.getBoundingClientRect().top
        if (top < firstTop) { firstTop = top; firstId = id }
        if (top <= line && top > bestTop) { bestTop = top; best = id }
      }
      setActive(best ?? firstId ?? ids[0])
    }

    // Coalesced into a frame: scroll fires far more often than the rail can
    // usefully change, and every one of these reads layout.
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(measure) }

    measure()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      if (frame) cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [ids])

  return active
}

function NavRow({ id, label, active }: { id: string; label: string; active: boolean }) {
  return (
    <button
      onClick={() => go(id)}
      aria-current={active ? 'true' : undefined}
      className={cn(
        'relative flex w-full items-center gap-4 rounded-(--radius-cards) px-3 py-2.5 text-left transition-colors',
        active
          ? 'bg-(--surface-3) text-(--accent)'
          : 'text-(--ink-muted) hover:bg-(--surface-2) hover:text-(--ink)',
      )}
    >
      {active && (
        <span aria-hidden="true"
          className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-(--radius-buttons) bg-(--accent)" />
      )}
      <span aria-hidden="true" className="grid h-6 w-6 shrink-0 place-items-center">
        {id === 'top' ? (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"
                  stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
          </svg>
        ) : (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M8 5.5v13l11-6.5z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
          </svg>
        )}
      </span>
      <span className="t-body font-bold">{label}</span>
    </button>
  )
}

function LibraryRow({ row, active }: { row: Row; active: boolean }) {
  return (
    <button
      onClick={() => go(row.id)}
      aria-current={active ? 'true' : undefined}
      className={cn(
        'relative flex w-full items-center gap-3 rounded-(--radius-cards) p-2 text-left transition-colors',
        active ? 'bg-(--surface-3)' : 'hover:bg-(--surface-2)',
      )}
    >
      {active && (
        <span aria-hidden="true"
          className="absolute left-0 top-1/2 h-8 w-[3px] -translate-y-1/2 rounded-(--radius-buttons) bg-(--accent)" />
      )}
      <span
        aria-hidden="true"
        className="h-12 w-12 shrink-0 rounded-(--radius-images)"
        style={{ backgroundImage: `linear-gradient(135deg, ${row.from}, ${row.to})` }}
      />
      <span className="min-w-0">
        <span className={cn('t-body block truncate font-semibold', active ? 'text-(--accent)' : 'text-(--ink)')}>
          {row.title}
        </span>
        <span className="t-body-sm block truncate text-(--ink-muted)">
          {/* The reference puts a status word where the metadata goes. Saying
              which one you are reading is more use than repeating the type. */}
          {active ? 'Now reading' : row.kind}
        </span>
      </span>
      {active && (
        <span aria-hidden="true" className="ml-auto shrink-0 pr-1 text-(--accent)">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <rect x="0.5" y="5" width="2.2" height="4" rx="1.1" fill="currentColor" />
            <rect x="4" y="2" width="2.2" height="10" rx="1.1" fill="currentColor" />
            <rect x="7.5" y="4" width="2.2" height="6" rx="1.1" fill="currentColor" />
            <rect x="11" y="6" width="2.2" height="2" rx="1.1" fill="currentColor" />
          </svg>
        </span>
      )}
    </button>
  )
}

function PromptCard({
  heading, body, action, target,
}: { heading: string; body: string; action: string; target: string }) {
  return (
    <div className="rounded-(--radius-cards) bg-(--surface-2) p-3">
      <p className="t-body font-bold text-(--ink)">{heading}</p>
      <p className="t-body-sm mt-1.5 text-(--ink-muted)">{body}</p>
      <button onClick={() => go(target)} className="btn btn-invert btn-sm mt-3.5">
        {action}
      </button>
    </div>
  )
}

export function LibraryRail() {
  const active = useActiveSection(WATCHED)

  return (
    <aside aria-label="Library" className="plate rail no-scrollbar hidden lg:block">
      <div className="px-2 pb-4 pt-3">
        <nav aria-label="Jump to" className="grid gap-1 px-1">
          {NAV.map(([id, label]) => (
            <NavRow key={id} id={id} label={label} active={active === id} />
          ))}
        </nav>

        <div className="mx-3 my-3 h-px bg-(--line)" />

        <div className="flex items-center justify-between px-3 pb-2">
          <h2 className="t-body font-bold text-(--ink)">Your Library</h2>
          <span className="t-body-sm text-(--ink-muted)">{PROCESS.length + SURFACES.length} items</span>
        </div>

        <p className="t-caption px-3 pb-2 font-bold uppercase tracking-[0.12em] text-(--ink-muted)">
          The process
        </p>
        <div className="grid gap-0.5">
          {PROCESS.map((r) => <LibraryRow key={r.id} row={r} active={active === r.id} />)}
        </div>

        <p className="t-caption px-3 pb-2 pt-4 font-bold uppercase tracking-[0.12em] text-(--ink-muted)">
          The product
        </p>
        <div className="grid gap-0.5">
          {SURFACES.map((r) => <LibraryRow key={r.id} row={r} active={active === r.id} />)}
        </div>

        <div className="mt-4 grid gap-3 px-1">
          <PromptCard
            heading="Hear it on your own track"
            body="Load a file from your device and move the pitch and the speed yourself."
            action="Open the demo"
            target="try"
          />
          <PromptCard
            heading="Read how it was built"
            body="Research, architecture, design system, and a working audio engine."
            action="Open the case study"
            target="case"
          />
        </div>

        {/* The reference's language selector, kept because it is part of the
            shell's silhouette. It states the one language this page is in
            rather than pretending to switch to others that do not exist. */}
        <div className="px-3 pt-6">
          <span className="inline-flex items-center gap-2 rounded-(--radius-buttons) border border-(--line-strong)
                           px-3 py-1.5 text-(--ink-muted)">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
              <path d="M3 12h18M12 3c2.5 3 2.5 15 0 18M12 3c-2.5 3-2.5 15 0 18"
                    stroke="currentColor" strokeWidth="1.8" />
            </svg>
            <span className="t-body-sm">English</span>
          </span>
        </div>
      </div>
    </aside>
  )
}
