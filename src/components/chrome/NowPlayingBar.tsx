import { Cover } from '@/components/ui/Cover'
import { IconButton } from '@/components/ui/Button'
import { Heart, Pause, Play, SkipBack, SkipFwd, Sliders } from '@/components/Icons'
import { Scrubber } from '@/components/player/Scrubber'
import { usePlayer } from '@/store/PlayerProvider'
import { describe } from '@/lib/format'
import { isNeutral } from '@/audio/types'

/** Desktop transport bar. Mobile uses the full-screen Now Playing instead. */
export function NowPlayingBar({ onOpenVibe, onOpenFull }: { onOpenVibe: () => void; onOpenFull: () => void }) {
  const { track, playing, toggle, next, prev, time, duration, seek, settings, rendering } = usePlayer()
  const altered = rendering === 'yours' && !isNeutral(settings)

  return (
    <footer className="hidden h-[72px] shrink-0 items-center gap-4 border-t border-(--color-border-hairline) bg-(--color-black-900) px-4 md:flex">
      <div className="flex w-[30%] min-w-0 items-center gap-3">
        <button onClick={onOpenFull} aria-label="Open now playing">
          <Cover from={track.cover[0]} to={track.cover[1]} src={track.art} rounded="xs" className="h-14 w-14 shrink-0" />
        </button>
        <div className="min-w-0">
          <div className="truncate text-[14px] font-semibold text-white">{track.title}</div>
          <div className="truncate text-[12px] text-(--color-text-secondary)">
            {altered ? `${track.artist} · altered by you` : track.artist}
          </div>
        </div>
        <IconButton label="Save to your library" className="ml-1 h-11 w-11"><Heart size={18} /></IconButton>
      </div>

      <div className="flex min-w-0 flex-1 flex-col items-center gap-1">
        <div className="flex items-center gap-5">
          <IconButton label="Previous" onClick={prev} className="h-11 w-11"><SkipBack size={20} /></IconButton>
          <button
            onClick={toggle}
            aria-label={playing ? 'Pause' : 'Play'}
            className="grid h-8 w-8 place-items-center rounded-full bg-white text-black transition-transform hover:scale-[1.06] active:scale-[0.94]"
          >
            {playing ? <Pause size={15} /> : <Play size={15} className="ml-[1px]" />}
          </button>
          <IconButton label="Next" onClick={next} className="h-11 w-11"><SkipFwd size={20} /></IconButton>
        </div>
        <div className="w-full max-w-[520px]">
          <Scrubber time={time} duration={duration} onSeek={seek} />
        </div>
      </div>

      <div className="flex w-[30%] items-center justify-end gap-3">
        {altered && (
          <span className="hidden truncate text-[11px] font-medium text-(--color-accent) lg:block">
            {describe(settings)}
          </span>
        )}
        <IconButton label="Make it yours" onClick={onOpenVibe} active={altered} className="h-9 w-9">
          <Sliders size={20} />
        </IconButton>
      </div>
    </footer>
  )
}
