import { useDrag } from '@/lib/useDrag'
import { signed } from '@/lib/format'

interface Props {
  pitch: number
  speed: number
  onChange: (v: { pitch: number; speed: number }) => void
}

const PITCH_RANGE = 12
const SPEED_MIN = 0.5
const SPEED_MAX = 1.5

/**
 * Two-axis control: horizontal is speed, vertical is pitch.
 *
 * These are genuinely independent in the engine — speed is a time-stretch on
 * the media element, pitch is a granular shift in the graph — so a 2D pad is
 * an honest representation. If they were coupled (as they are on a turntable)
 * this would have to be a single diagonal slider.
 */
export function PitchSpeedPad({ pitch, speed, onChange }: Props) {
  const { ref, handlers } = useDrag(({ x, y }) => {
    const rawPitch = (0.5 - y) * 2 * PITCH_RANGE
    const rawSpeed = SPEED_MIN + x * (SPEED_MAX - SPEED_MIN)
    onChange({
      pitch: Math.round(rawPitch),
      speed: Math.round(rawSpeed * 100) / 100,
    })
  })

  const left = ((speed - SPEED_MIN) / (SPEED_MAX - SPEED_MIN)) * 100
  const top = (0.5 - pitch / (PITCH_RANGE * 2)) * 100

  const nudge = (dp: number, ds: number) => onChange({
    pitch: Math.max(-PITCH_RANGE, Math.min(PITCH_RANGE, pitch + dp)),
    speed: Math.max(SPEED_MIN, Math.min(SPEED_MAX, Math.round((speed + ds) * 100) / 100)),
  })

  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between">
        <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-(--color-text-secondary)">
          Pitch and speed
        </span>
        <span className="text-[12px] font-semibold tabular-nums text-white">
          {signed(pitch)} · {speed.toFixed(2)}×
        </span>
      </div>

      <div
        ref={ref}
        role="application"
        aria-label={`Pitch ${signed(pitch)} semitones, speed ${speed.toFixed(2)} times`}
        tabIndex={0}
        onKeyDown={(e) => {
          const map: Record<string, [number, number]> = {
            ArrowUp: [1, 0], ArrowDown: [-1, 0], ArrowRight: [0, 0.02], ArrowLeft: [0, -0.02],
          }
          const m = map[e.key]
          if (m) { e.preventDefault(); nudge(m[0], m[1]) }
        }}
        className="relative aspect-[16/11] w-full cursor-crosshair touch-none overflow-hidden rounded-(--radius-md) border border-(--color-border-hairline) bg-(--color-black-700) [container-type:size]"
        {...handlers}
      >
        {/* grid */}
        <div className="pointer-events-none absolute inset-0 opacity-[0.13]">
          {[25, 50, 75].map((p) => (
            <div key={`v${p}`} className="absolute top-0 h-full w-px bg-white" style={{ left: `${p}%` }} />
          ))}
          {[25, 50, 75].map((p) => (
            <div key={`h${p}`} className="absolute left-0 h-px w-full bg-white" style={{ top: `${p}%` }} />
          ))}
        </div>
        {/* centre = untouched */}
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-6 w-6 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/25" />

        <span className="pointer-events-none absolute left-2.5 top-2 text-[10px] font-semibold uppercase tracking-wide text-(--color-text-disabled)">Higher</span>
        <span className="pointer-events-none absolute bottom-2 left-2.5 text-[10px] font-semibold uppercase tracking-wide text-(--color-text-disabled)">Lower</span>
        <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-semibold uppercase tracking-wide text-(--color-text-disabled)">Faster</span>

        <div
          className="pointer-events-none absolute left-0 top-0 h-6 w-6 rounded-full bg-(--color-accent) shadow-[0_0_14px_rgba(30,215,96,0.45)] will-change-transform"
          style={{ transform: `translate3d(calc(${left}cqw - 12px), calc(${top}cqh - 12px), 0)` }}
        />
      </div>
    </div>
  )
}
