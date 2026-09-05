import { useState } from 'react'
import { useDemoContext } from './DemoContext'
import { Coach, useOnce } from '../Coach'
import { useInView } from '../useInView'
import { useDrag } from '@/lib/useDrag'
import { PRESETS } from '@/audio/presets'
import { EQ_BANDS, type EqGains } from '@/audio/types'
import { settingsEqual } from '@/audio/types'
import { signed } from '@/lib/format'
import { cn } from '@/lib/cn'

const PITCH_RANGE = 12
const SPEED_MIN = 0.5
const SPEED_MAX = 1.5

/**
 * The customiser, built to the W07 screen in the Figma file.
 *
 * That screen is the desktop panel: a header naming the track, a row of feels
 * to start from, a two axis pad for pitch and speed, an advanced tone section
 * behind a disclosure, a keyboard hint, and two stacked actions at the foot.
 * This is that panel, wired to the live engine.
 *
 * The pad replaces three sliders. Pitch and speed are genuinely independent in
 * this engine, which is the whole argument the case study makes, and two
 * separate sliders quietly imply they might not be. A pad puts them on two
 * axes of one surface, so moving along one and not the other is something you
 * can see as well as hear. It is also the control the design was drawn around.
 *
 * The one deviation from W07: its primary action reads "Save as my version".
 * There is no library on this page to save into, so the button would be a
 * label for something that does not happen. It plays your version instead,
 * which is the real equivalent here, and the shape and placement are unchanged.
 */
export function VibePanel() {
  const d = useDemoContext()
  const [advanced, setAdvanced] = useState(false)
  const [padCoach, dismissPadCoach] = useOnce('pad', 1400)
  // Green while this panel is on screen, quiet once it is not.
  const { ref: rootRef, inView } = useInView<HTMLDivElement>()

  const { pitch, speed } = d.settings

  const move = ({ x, y }: { x: number; y: number }) => {
    if (padCoach) dismissPadCoach()
    d.setSettings({
      pitch: Math.round((0.5 - y) * 2 * PITCH_RANGE),
      speed: Math.round((SPEED_MIN + x * (SPEED_MAX - SPEED_MIN)) * 100) / 100,
    })
  }
  const { ref: padRef, handlers } = useDrag(move)

  const left = ((speed - SPEED_MIN) / (SPEED_MAX - SPEED_MIN)) * 100
  const top = (0.5 - pitch / (PITCH_RANGE * 2)) * 100

  const nudge = (dp: number, ds: number) => {
    if (padCoach) dismissPadCoach()
    d.setSettings({
      pitch: Math.max(-PITCH_RANGE, Math.min(PITCH_RANGE, pitch + dp)),
      speed: Math.max(SPEED_MIN, Math.min(SPEED_MAX, Math.round((speed + ds) * 100) / 100)),
    })
  }

  const setBand = (i: number, v: number) => {
    const next = [...d.settings.eq] as EqGains
    next[i] = v
    d.setSettings({ eq: next })
  }

  return (
    <div ref={rootRef} className="relative overflow-hidden rounded-(--radius-cards) bg-(--surface-2)">
      {/* W07 carries a soft wash behind the top of the panel. It is the only
          decoration on it, and it stops the header reading as a toolbar. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[200px]"
        style={{ backgroundImage: 'linear-gradient(180deg, rgba(30,215,96,0.10), rgba(30,215,96,0))' }}
      />

      <div className="relative p-6">
        {/* ── header ── */}
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h3 className="t-heading-sm text-(--ink)">Make it yours</h3>
            <p className="t-body-sm mt-1 truncate text-(--ink-muted)">
              {d.track.title} · {d.local ? 'From your device' : d.track.artist}
            </p>
          </div>
          <button
            onClick={d.reset}
            disabled={!d.touched}
            aria-label="Reset every control"
            className="shrink-0 text-(--ink-muted) transition-colors hover:text-(--ink) disabled:opacity-30"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        {/* ── start from a feel ── */}
        <p className="t-caption mt-6 font-bold uppercase tracking-[0.12em] text-(--ink-muted)">
          Start from a feel
        </p>
        {/* The shared button variants, not bespoke fills.
            A preset is shown as selected only while it is actually what you
            are hearing: the settings still match it and the player is on your
            version rather than the original. Marking it any other way would
            claim something the audio does not support. And the emphasis goes
            quiet once the panel scrolls away, because a green fill is worth
            spending while you are looking at it and not afterwards. */}
        <div className="mt-3 flex flex-wrap gap-2">
          {PRESETS.map((p) => {
            const active = d.rendering === 'yours' && settingsEqual(p.settings, d.settings)
            return (
              <button
                key={p.id}
                onClick={() => d.applyPreset(p.settings)}
                aria-pressed={active}
                className={cn('btn px-3.5',
                  active ? (inView ? 'btn-selected' : 'btn-selected-quiet') : 'btn-subtle')}
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M3 12h3l2-6 4 12 3-8 2 2h4" stroke="currentColor" strokeWidth="2"
                        strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {p.name}
              </button>
            )
          })}
        </div>

        {/* ── pitch and speed ── */}
        <p className="t-caption mt-6 font-bold uppercase tracking-[0.12em] text-(--ink-muted)">
          Pitch and speed
        </p>

        <div className="relative mt-3">
          <div
            ref={padRef}
            role="application"
            tabIndex={0}
            aria-label={`Pitch and Speed pad. Pitch ${signed(pitch)} semitones, Speed ${speed.toFixed(2)} times. Use the arrow keys to nudge.`}
            onKeyDown={(e) => {
              const map: Record<string, [number, number]> = {
                ArrowUp: [1, 0], ArrowDown: [-1, 0], ArrowRight: [0, 0.02], ArrowLeft: [0, -0.02],
              }
              const m = map[e.key]
              if (m) { e.preventDefault(); nudge(m[0], m[1]) }
            }}
            className="relative aspect-[352/214] w-full cursor-crosshair touch-none overflow-hidden
                       rounded-(--radius-cards) bg-(--surface) [container-type:size]
                       focus-visible:outline focus-visible:outline-2 focus-visible:outline-(--accent)"
            {...handlers}
          >
            {/* grid */}
            {/* --ink rather than white. The app's own pad hardcodes white and
                is allowed to, because it renders a product screen that is dark
                whatever the page is doing. This panel is the page, so its grid
                has to resolve through the theme like everything else on it. */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-[0.14]">
              {[25, 50, 75].map((p) => (
                <div key={`v${p}`} className="absolute top-0 h-full w-px bg-(--ink)" style={{ left: `${p}%` }} />
              ))}
              {[33, 66].map((p) => (
                <div key={`h${p}`} className="absolute left-0 h-px w-full bg-(--ink)" style={{ top: `${p}%` }} />
              ))}
            </div>

            {/* crosshair through the puck, so the two readouts have something
                that visibly connects them to where it sits */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0">
              <div className="absolute top-0 h-full w-px bg-(--accent)/25" style={{ left: `${left}%` }} />
              <div className="absolute left-0 h-px w-full bg-(--accent)/25" style={{ top: `${top}%` }} />
            </div>

            {/* the neutral centre, so there is somewhere to come back to */}
            <div aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2
                         rounded-full border border-(--ink)/25" />

            <span className="pointer-events-none absolute left-3 top-2.5 text-[10px] font-bold uppercase tracking-[0.1em] text-(--ink-muted)">
              Pitch {signed(pitch)}
            </span>
            <span className="pointer-events-none absolute bottom-2.5 left-3 text-[10px] font-bold uppercase tracking-[0.1em] text-(--ink-muted)">
              Speed {speed.toFixed(2)}×
            </span>

            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-0 top-0 h-6 w-6 rounded-full bg-(--accent)
                         shadow-[0_0_16px_rgba(30,215,96,0.5)] will-change-transform"
              style={{ transform: `translate3d(calc(${left}cqw - 12px), calc(${top}cqh - 12px), 0)` }}
            />
          </div>

          <Coach
            open={padCoach}
            onDismiss={dismissPadCoach}
            title="Drag the green dot"
            body="Up and down moves the pitch. Left and right moves the speed. They are independent, so one never drags the other along."
            arrow="up"
            className="absolute left-4 top-[calc(100%-56px)]"
          />
        </div>

        {/* ── advanced tone ── */}
        <button
          onClick={() => setAdvanced((v) => !v)}
          aria-expanded={advanced}
          className="mt-4 flex w-full items-center gap-3 rounded-(--radius-cards) bg-(--surface) px-4 py-3.5 text-left
                     transition-colors hover:bg-(--surface-3)"
        >
          <span aria-hidden="true" className="shrink-0 text-(--ink-muted)">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path d="M4 7h10M18 7h2M4 17h4M12 17h8M16 4v6M8 14v6" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
            </svg>
          </span>
          <span className="min-w-0 flex-1">
            <span className="t-body block font-semibold text-(--ink)">Advanced tone</span>
            <span className="t-body-sm block text-(--ink-muted)">Five band equaliser and room</span>
          </span>
          <span aria-hidden="true" className={cn('shrink-0 text-(--ink-muted) transition-transform', advanced && 'rotate-180')}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        </button>

        {advanced && (
          <div className="mt-3 rounded-(--radius-cards) bg-(--surface) p-4">
            <div className="flex items-end justify-between gap-2">
              {EQ_BANDS.map((band, i) => (
                <label key={band.id} className="flex min-w-0 flex-1 flex-col items-center gap-2">
                  <span className="t-caption tabular-nums text-(--ink-muted)">{signed(d.settings.eq[i])}</span>
                  <input
                    type="range"
                    min={-12} max={12} step={1}
                    value={d.settings.eq[i]}
                    onChange={(e) => setBand(i, Number(e.target.value))}
                    aria-label={`${band.label} at ${band.hz} hertz`}
                    className="eq-slider"
                  />
                  <span className="t-caption truncate text-(--ink-muted)">{band.label}</span>
                </label>
              ))}
            </div>

            <label className="mt-5 block">
              <span className="mb-2 flex items-baseline justify-between">
                <span className="t-caption font-bold uppercase tracking-[0.1em] text-(--ink-muted)">Room</span>
                <span className="t-body-sm font-semibold tabular-nums text-(--ink)">
                  {Math.round(d.settings.reverb * 100)}%
                </span>
              </span>
              <input
                type="range" min={0} max={1} step={0.01}
                value={d.settings.reverb}
                onChange={(e) => d.setSettings({ reverb: Number(e.target.value) })}
                aria-label="Room"
                className="track-slider"
                style={{ '--fill': `${d.settings.reverb * 100}%` } as React.CSSProperties}
              />
            </label>
          </div>
        )}

        {/* ── keyboard hint ── */}
        <div className="mt-4 flex items-start gap-3 rounded-(--radius-cards) bg-(--surface) px-4 py-3">
          <span aria-hidden="true" className="mt-0.5 shrink-0 text-(--ink-muted)">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
              <path d="M12 11v5M12 8h.01" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </span>
          <p className="t-caption text-(--ink-muted)">
            Focus the pad and the arrow keys nudge it one semitone or one step at a time.
          </p>
        </div>

        {/* ── actions ── */}
        {/* W07 stacks two actions here. They are the A/B pair, so whichever
            one you are hearing carries the selected treatment and the other
            keeps a real frame rather than looking like a label sitting under
            a button. */}
        <div className="mt-5 grid gap-2.5">
          <button
            onClick={() => d.compare('yours')}
            disabled={!d.touched}
            aria-pressed={d.rendering === 'yours'}
            className={cn('btn btn-lg w-full disabled:opacity-40',
              d.rendering === 'yours' ? (inView ? 'btn-selected' : 'btn-selected-quiet') : 'btn-subtle')}
          >
            Hear your version
          </button>
          <button
            onClick={() => d.compare('original')}
            aria-pressed={d.rendering === 'original'}
            className={cn('btn btn-lg w-full',
              d.rendering === 'original' ? (inView ? 'btn-selected' : 'btn-selected-quiet') : 'btn-subtle')}
          >
            Back to the original
          </button>
        </div>

        <p className="t-caption mt-4 text-center text-(--ink-muted)">
          Nothing here changes the recording. The original is always one press away.
        </p>
      </div>
    </div>
  )
}
