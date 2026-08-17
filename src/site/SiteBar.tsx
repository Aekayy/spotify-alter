import { usePlayer } from '@/store/PlayerProvider'
import { Cover } from '@/components/ui/Cover'
import { IconButton } from '@/components/ui/Button'
import { Pause, Play, SkipBack, SkipFwd, Sliders } from '@/components/Icons'
import { Scrubber } from '@/components/player/Scrubber'
import { describe } from '@/lib/format'
import { isNeutral } from '@/audio/types'
import { isLocal } from '@/data/tracks'

/** Persistent transport docked to the bottom of the marketing page. */
export function SiteBar({ onOpenVibe, onOpenPlayer }: { onOpenVibe: () => void; onOpenPlayer: () => void }) {
  const { track, playing, toggle, next, prev, time, duration, seek, settings, rendering } = usePlayer()
  const altered = rendering === 'yours' && !isNeutral(settings)

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[--color-border-hairline] bg-[--color-black-900]/97 backdrop-blur-md">
      <div className="shell flex h-[68px] items-center gap-3 sm:gap-5">
        <button onClick={onOpenPlayer} className="flex min-w-0 items-center gap-3 sm:w-[26%]">
          <Cover from={track.cover[0]} to={track.cover[1]} rounded="xs" className="h-11 w-11 shrink-0" />
          <span className="min-w-0 text-left">
            <span className="block truncate text-[13px] font-semibold">{track.title}</span>
            <span className="block truncate text-[11px] text-[--color-text-secondary]">
              {isLocal(track) ? 'From your device' : track.artist}
              {altered && ' · yours'}
            </span>
          </span>
        </button>

        <div className="flex min-w-0 flex-1 flex-col items-center gap-1">
          <div className="flex items-center gap-4 sm:gap-5">
            <IconButton label="Previous" onClick={prev} className="hidden h-8 w-8 sm:grid"><SkipBack size={19} /></IconButton>
            <button
              onClick={toggle}
              aria-label={playing ? 'Pause' : 'Play'}
              className="grid h-9 w-9 place-items-center rounded-full bg-white text-black transition-transform hover:scale-105 active:scale-95"
            >
              {playing ? <Pause size={16} /> : <Play size={16} className="ml-[1px]" />}
            </button>
            <IconButton label="Next" onClick={next} className="hidden h-8 w-8 sm:grid"><SkipFwd size={19} /></IconButton>
          </div>
          <div className="hidden w-full max-w-[460px] sm:block">
            <Scrubber time={time} duration={duration} onSeek={seek} />
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 sm:w-[26%]">
          {altered && (
            <span className="hidden truncate text-[11px] font-medium text-[--color-accent] lg:block">
              {describe(settings)}
            </span>
          )}
          <IconButton label="Make it yours" onClick={onOpenVibe} active={altered} className="h-9 w-9">
            <Sliders size={20} />
          </IconButton>
        </div>
      </div>
    </div>
  )
}
