import { useState } from 'react'
import { useDrag } from '@/lib/useDrag'
import { mmss } from '@/lib/format'

interface Props {
  time: number
  duration: number
  onSeek: (t: number) => void
}

export function Scrubber({ time, duration, onSeek }: Props) {
  const [hover, setHover] = useState(false)
  const pct = duration > 0 ? Math.min(1, time / duration) : 0
  const { ref, handlers } = useDrag(({ x }) => onSeek(x * duration))

  return (
    <div className="w-full select-none">
      <div
        ref={ref}
        role="slider"
        aria-label="Seek"
        aria-valuemin={0}
        aria-valuemax={Math.round(duration)}
        aria-valuenow={Math.round(time)}
        aria-valuetext={mmss(time)}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') onSeek(Math.min(duration, time + 5))
          if (e.key === 'ArrowLeft') onSeek(Math.max(0, time - 5))
        }}
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
        className="group relative flex h-3 cursor-pointer items-center"
        {...handlers}
      >
        <div className="h-1 w-full overflow-hidden rounded-full bg-(--color-surface-track)">
          <div
            className="h-full w-full origin-left rounded-full bg-white will-change-transform group-hover:bg-(--color-accent)"
            style={{ transform: `scaleX(${pct})` }}
          />
        </div>
        <div
          className="pointer-events-none absolute h-3 w-3 rounded-full bg-white shadow transition-opacity"
          style={{ left: `calc(${pct * 100}% - 6px)`, opacity: hover ? 1 : 0 }}
        />
      </div>
      <div className="mt-1.5 flex justify-between text-[11px] font-medium tabular-nums text-(--color-text-secondary)">
        <span>{mmss(time)}</span>
        <span>−{mmss(Math.max(0, duration - time))}</span>
      </div>
    </div>
  )
}
