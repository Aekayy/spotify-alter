import { useState } from 'react'
import { WebAlterScreen, WebBrowseScreen, WEB_H, WEB_W } from './mockups/WebScreens'
import { cn } from '@/lib/cn'
import { useInView } from './useInView'

/** Browser chrome, sized so the 1440 x 900 screen inside scales cleanly. */
function BrowserFrame({ scale, children }: { scale: number; children: React.ReactNode }) {
  const w = Math.round(WEB_W * scale)
  const h = Math.round(WEB_H * scale)
  return (
    <div data-theme="dark" className="overflow-hidden rounded-[8px] bg-[#0a0a0a] ring-1 ring-white/10 text-(--ink)" style={{ width: w }}>
      <div className="flex items-center gap-2 bg-(--surface) px-3 py-2.5">
        {['#ff5f57', '#febc2e', '#28c840'].map((c) => (
          <span key={c} className="h-[10px] w-[10px] rounded-full" style={{ background: c }} />
        ))}
        <span className="ml-3 flex h-6 flex-1 items-center rounded-[4px] bg-(--surface-2) px-3">
          <span className="t-caption text-[#6a6a6a]">open.spotify.com</span>
        </span>
      </div>
      <div className="relative overflow-hidden" style={{ width: w, height: h }}>
        <div style={{ width: WEB_W, height: WEB_H, transform: `scale(${scale})`, transformOrigin: 'top left' }}>
          {children}
        </div>
      </div>
    </div>
  )
}

const VIEWS = [
  {
    id: 'alter',
    tab: 'Altering a track',
    title: 'The panel sits beside the song',
    body: 'No modal, no separate page. The controls open in the right rail so the track you are changing stays in front of you.',
    screen: <WebAlterScreen />,
  },
  {
    id: 'browse',
    tab: 'Browsing versions',
    title: 'Everything saved, from everywhere',
    body: 'Filter by the kind of change rather than by genre. Slowed, sped up, night drive. Each one plays on your own copy.',
    screen: <WebBrowseScreen />,
  },
]

/**
 * The desktop surfaces. Tabbed rather than stacked, because two full browser
 * frames side by side would each be too small to read anything in.
 */
export function WebBand() {
  const [i, setI] = useState(0)
  const { ref: bandRef, inView } = useInView<HTMLDivElement>()
  const v = VIEWS[i]

  return (
    <section id="desktop" className="scroll-mt-20 border-y border-(--line) bg-(--surface) py-16 md:py-[64px]">
      <div className="shell">
        <div className="mb-10 max-w-[58ch]">
          <p className="t-caption mb-4 font-semibold uppercase tracking-[0.14em] text-(--accent-ink)">
            On the desktop
          </p>
          <h2 className="t-heading text-(--ink)">The same feature, more room</h2>
          <p className="t-body mt-5 max-w-[48ch] text-(--ink-muted)">
            Desktop has space the phone does not, so the controls sit open beside the track
            instead of rising over it.
          </p>
        </div>

        {/* A switch, not two calls to action.

            These were two separate pills, the selected one filled green, and
            green filled is what every real button on this page looks like. So
            the selected option read as something to press, and pressing it
            appeared to do nothing, because it was already the thing being
            shown. Enclosing both options in one track is what makes a
            segmented control legible as a choice between states: the thumb
            moves inside the groove rather than an isolated button lighting up.
            The label below says so outright, because a control that has to be
            worked out is a control that has already failed. */}
        <div ref={bandRef} className="mb-8">
          <div
            role="tablist"
            aria-label="Desktop views"
            className="inline-flex rounded-full bg-(--surface-2) p-1 ring-1 ring-(--line-strong)"
            onKeyDown={(e) => {
              // Left and right move between tabs, which is what a tablist is
              // expected to do and what a pair of plain buttons never did.
              if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
              e.preventDefault()
              const next = (i + (e.key === 'ArrowRight' ? 1 : VIEWS.length - 1)) % VIEWS.length
              setI(next)
              document.getElementById(`webtab-${VIEWS[next].id}`)?.focus()
            }}
          >
            {VIEWS.map((view, k) => (
              <button
                key={view.id}
                id={`webtab-${view.id}`}
                role="tab"
                aria-selected={k === i}
                aria-controls="webpanel"
                tabIndex={k === i ? 0 : -1}
                onClick={() => setI(k)}
                className={cn(
                  'h-11 rounded-full px-5 t-body-sm transition-colors',
                  // Selected is the accent fill, not a shade of the track. A
                  // grey thumb on a grey groove measured 1.13:1 against its
                  // neighbour in light mode, which is exactly why neither
                  // option looked chosen. Green is what Spotify uses for an
                  // active filter, and --on-accent is the label colour already
                  // proven against it on both themes.
                  k === i
                    ? inView
                      ? 'bg-(--accent) font-bold text-(--on-accent) shadow-[0_1px_2px_rgba(0,0,0,0.18)]'
                      : 'bg-(--surface-3) font-bold text-(--ink) shadow-[0_1px_2px_rgba(0,0,0,0.12)]'
                    : 'font-semibold text-(--ink-muted) hover:text-(--ink)',
                )}
              >
                {view.tab}
              </button>
            ))}
          </div>
          <p className="t-caption mt-3 text-(--ink-muted)">
            Pick either one to change the screen shown below.
          </p>
        </div>

        <div
          id="webpanel"
          role="tabpanel"
          aria-labelledby={`webtab-${v.id}`}
          className="grid items-start gap-10 lg:grid-cols-[auto_1fr] lg:gap-14"
        >
          <div className="mx-auto lg:mx-0">
            {/* Four sizes, each chosen to fit the narrowest viewport in its
                range. The smallest used to be 0.34, which is 490px wide, and
                on a phone that pushed the whole page sideways. */}
            <div className="hidden xl:block"><BrowserFrame scale={0.52}>{v.screen}</BrowserFrame></div>
            <div className="hidden lg:block xl:hidden"><BrowserFrame scale={0.42}>{v.screen}</BrowserFrame></div>
            <div className="hidden sm:block lg:hidden"><BrowserFrame scale={0.34}>{v.screen}</BrowserFrame></div>
            <div className="sm:hidden"><BrowserFrame scale={0.23}>{v.screen}</BrowserFrame></div>
          </div>
          <div className="max-w-[42ch]">
            <h3 className="t-heading-sm text-(--ink)">{v.title}</h3>
            <p className="t-body mt-4 text-(--ink-muted)">{v.body}</p>
            <ul className="mt-8 grid gap-4">
              {[
                ['Right rail, not a modal', 'The track never leaves the screen.'],
                ['Same tokens as mobile', 'One system, two densities.'],
                ['Keyboard reachable', 'Every control is tabbable and labelled.'],
              ].map(([h, b]) => (
                <li key={h} className="border-t border-(--line) pt-4">
                  <span className="t-body-sm block font-semibold text-(--ink)">{h}</span>
                  <span className="t-body-sm block text-(--ink-muted)">{b}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
