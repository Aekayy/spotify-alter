import { EQ_BANDS, type EqGains } from '@/audio/types'
import { cn } from '@/lib/cn'

interface Props {
  gains: EqGains
  onChange: (g: EqGains) => void
}

export function EqBands({ gains, onChange }: Props) {
  const set = (i: number, v: number) => {
    const next = [...gains] as EqGains
    next[i] = Math.max(-12, Math.min(12, v))
    onChange(next)
  }

  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between">
        <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-(--color-text-secondary)">Tone</span>
        <button
          onClick={() => onChange([0, 0, 0, 0, 0])}
          className="text-[12px] font-semibold text-(--color-text-secondary) transition-colors hover:text-white"
        >
          Flat
        </button>
      </div>

      <div className="flex items-end justify-between gap-2 rounded-(--radius-md) border border-(--color-border-hairline) bg-(--color-black-700) px-3 py-3">
        {EQ_BANDS.map((band, i) => {
          const g = gains[i]
          const pct = ((g + 12) / 24) * 100
          return (
            <label key={band.id} className="flex flex-1 flex-col items-center gap-2">
              <span className={cn(
                'text-[11px] font-semibold tabular-nums',
                g === 0 ? 'text-(--color-text-disabled)' : 'text-white',
              )}>
                {g > 0 ? `+${g}` : g}
              </span>

              <div className="relative h-28 w-full">
                {/* track */}
                <div className="absolute left-1/2 top-0 h-full w-1 -translate-x-1/2 rounded-full bg-(--color-surface-track)" />
                {/* fill from centre */}
                <div
                  className="absolute left-1/2 w-1 -translate-x-1/2 rounded-full bg-(--color-accent)"
                  style={{
                    bottom: g >= 0 ? '50%' : `${pct}%`,
                    height: `${Math.abs(g) / 24 * 100}%`,
                  }}
                />
                <input
                  type="range"
                  min={-12}
                  max={12}
                  step={1}
                  value={g}
                  aria-label={`${band.label}, ${band.hz} hertz`}
                  onChange={(e) => set(i, Number(e.target.value))}
                  className="absolute left-1/2 top-1/2 h-6 w-28 -translate-x-1/2 -translate-y-1/2 -rotate-90 cursor-pointer appearance-none bg-transparent
                             [&::-webkit-slider-thumb]:h-3.5 [&::-webkit-slider-thumb]:w-3.5 [&::-webkit-slider-thumb]:appearance-none
                             [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white
                             [&::-moz-range-thumb]:h-3.5 [&::-moz-range-thumb]:w-3.5 [&::-moz-range-thumb]:rounded-full
                             [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-white"
                />
              </div>

              <span className="text-[10px] font-medium text-(--color-text-secondary)">{band.label}</span>
            </label>
          )
        })}
      </div>
    </div>
  )
}
