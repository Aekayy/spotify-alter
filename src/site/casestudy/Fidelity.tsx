import { PhoneFrame } from '../mockups/PhoneFrame'
import { PlayerScreen, SheetScreen } from '../mockups/Screens'

/**
 * The three fidelities, shown as artifacts rather than described.
 *
 * Wireframe is drawn from primitives so it reads as a wireframe. Low fidelity
 * is the real layout with colour removed, which is what a greyscale pass
 * actually is: same structure, no hierarchy from hue. High fidelity is the
 * shipped screen, so the strip cannot drift out of date.
 */

const g = (w: string, h: number, r = 3) =>
  ({ width: w, height: h, borderRadius: r, background: 'var(--wire)' })

/** Boxes and rules only. No copy, no colour, no decisions about either. */
export function WireframeScreen({ variant }: { variant: 'player' | 'sheet' }) {
  return (
    <div className="h-full w-full bg-(--note) p-5 pt-14">
      {variant === 'player' ? (
        <div className="flex h-full flex-col gap-5">
          <div className="mx-auto" style={g('60%', 10)} />
          <div className="w-full" style={{ ...g('100%', 0), aspectRatio: '1', height: 'auto' }} />
          <div className="grid gap-2">
            <div style={g('70%', 20)} />
            <div style={g('45%', 13)} />
          </div>
          <div style={g('100%', 4, 2)} />
          <div className="flex items-center justify-between px-2">
            {[18, 24, 44, 24, 18].map((s, i) => (
              <div key={i} style={{ ...g(`${s}px`, s), borderRadius: 999 }} />
            ))}
          </div>
          <div className="mt-auto" style={g('100%', 64, 8)} />
        </div>
      ) : (
        <div className="flex h-full flex-col gap-4">
          <div className="mx-auto" style={g('34px', 4, 2)} />
          <div style={g('55%', 22)} />
          <div style={g('40%', 12)} />
          <div style={g('100%', 40, 20)} />
          <div style={{ ...g('100%', 0, 6), aspectRatio: '16/11', height: 'auto' }} />
          <div className="flex items-end justify-between gap-2" style={{ height: 120 }}>
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className="flex-1" style={g('100%', 96, 2)} />
            ))}
          </div>
          <div className="mt-auto" style={g('100%', 44, 22)} />
        </div>
      )}
    </div>
  )
}

/** The real screen with colour removed. */
export function LoFiScreen({ variant }: { variant: 'player' | 'sheet' }) {
  return (
    <div className="h-full w-full" style={{ filter: 'grayscale(1) contrast(0.92) brightness(1.05)' }}>
      {variant === 'player' ? <PlayerScreen /> : <SheetScreen />}
    </div>
  )
}

const LABELS = ['Wireframe', 'Low fidelity', 'High fidelity'] as const

/** Mobile: three phones, one per fidelity. */
export function MobileFidelity({ variant = 'sheet' }: { variant?: 'player' | 'sheet' }) {
  const screens = [
    <WireframeScreen key="w" variant={variant} />,
    <LoFiScreen key="l" variant={variant} />,
    variant === 'player' ? <PlayerScreen key="h" /> : <SheetScreen key="h" />,
  ]
  return (
    <div className="grid grid-cols-3 gap-4 sm:gap-8">
      {screens.map((s, i) => (
        <figure key={LABELS[i]} className="flex flex-col items-center">
          <PhoneFrame scale={0.32}>{s}</PhoneFrame>
          <figcaption className="t-caption mt-4 font-semibold uppercase tracking-[0.1em] text-(--ink-muted)">
            {LABELS[i]}
          </figcaption>
        </figure>
      ))}
    </div>
  )
}

/** A minimal browser chrome, so the desktop artifacts read as desktop. */
function BrowserFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="w-full overflow-hidden rounded-[6px] bg-(--page) ring-1 ring-(--line)">
      <div className="flex items-center gap-1.5 bg-(--surface) px-3 py-2">
        {['#3e3e3e', '#3e3e3e', '#3e3e3e'].map((c, i) => (
          <span key={i} className="h-2 w-2 rounded-full" style={{ background: c }} />
        ))}
        <span className="ml-3 h-3 flex-1 rounded-[2px] bg-(--surface-2)" />
      </div>
      <div className="aspect-[16/10] w-full bg-(--page)">{children}</div>
    </div>
  )
}

/** The desktop layout at each fidelity: sidebar, content, transport. */
function DesktopLayout({ fidelity }: { fidelity: 0 | 1 | 2 }) {
  const wire = fidelity === 0
  const flat = fidelity === 1
  const box = (bg: string) => (wire || flat ? '#2a2a2a' : bg)
  const accent = wire || flat ? '#4a4a4a' : '#1ed760'

  return (
    <div className="flex h-full w-full flex-col p-2">
      <div className="flex min-h-0 flex-1 gap-2">
        <div className="flex w-[26%] flex-col gap-1.5 rounded-[4px] p-2" style={{ background: box('#181818') }}>
          {[70, 55, 62, 48, 58, 44].map((w, i) => (
            <span key={i} className="h-1.5 rounded-full" style={{ width: `${w}%`, background: 'var(--wire)' }} />
          ))}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-2 rounded-[4px] p-3" style={{ background: box('#181818') }}>
          <span className="h-2.5 w-[38%] rounded-full" style={{ background: 'var(--wire-strong)' }} />
          <div className="grid flex-1 grid-cols-4 gap-2">
            {Array.from({ length: 8 }).map((_, i) => (
              <span key={i} className="rounded-[3px]" style={{ background: wire ? '#242424' : flat ? '#2e2e2e' : '#242424' }} />
            ))}
          </div>
        </div>
      </div>
      <div className="mt-2 flex items-center gap-3 rounded-[4px] px-3 py-2" style={{ background: box('#181818') }}>
        <span className="h-5 w-5 rounded-[2px]" style={{ background: 'var(--wire)' }} />
        <span className="h-1.5 w-[14%] rounded-full" style={{ background: 'var(--wire)' }} />
        <span className="mx-auto h-4 w-4 rounded-full" style={{ background: accent }} />
        <span className="h-1.5 w-[22%] rounded-full" style={{ background: 'var(--wire)' }} />
      </div>
    </div>
  )
}

export function DesktopFidelity() {
  return (
    <div className="grid gap-6 sm:grid-cols-3">
      {LABELS.map((label, i) => (
        <figure key={label}>
          <BrowserFrame><DesktopLayout fidelity={i as 0 | 1 | 2} /></BrowserFrame>
          <figcaption className="t-caption mt-3 font-semibold uppercase tracking-[0.1em] text-(--ink-muted)">
            {label}
          </figcaption>
        </figure>
      ))}
    </div>
  )
}
