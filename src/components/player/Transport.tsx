import { IconButton } from '@/components/ui/Button'
import { Pause, Play, Repeat, Shuffle, SkipBack, SkipFwd } from '@/components/Icons'

interface Props {
  playing: boolean
  onToggle: () => void
  onNext: () => void
  onPrev: () => void
  size?: 'md' | 'lg'
}

/**
 * Note the play button is WHITE here, not green. Spotify reserves the green
 * circular FAB for collection pages (album, playlist); inside Now Playing the
 * transport is white-on-dark. Getting this backwards is the single most common
 * tell in a Spotify redesign.
 */
export function Transport({ playing, onToggle, onNext, onPrev, size = 'lg' }: Props) {
  const btn = size === 'lg' ? 'h-16 w-16' : 'h-12 w-12'
  const glyph = size === 'lg' ? 26 : 20

  return (
    <div className="flex items-center justify-between">
      <IconButton label="Shuffle" className="h-11 w-11"><Shuffle size={22} /></IconButton>
      <IconButton label="Previous" onClick={onPrev} className="h-11 w-11 text-white">
        <SkipBack size={30} />
      </IconButton>
      <button
        onClick={onToggle}
        aria-label={playing ? 'Pause' : 'Play'}
        className={`${btn} grid place-items-center rounded-full bg-white text-black transition-transform duration-150 hover:scale-[1.06] active:scale-[0.94]`}
      >
        {playing ? <Pause size={glyph} /> : <Play size={glyph} className="ml-[2px]" />}
      </button>
      <IconButton label="Next" onClick={onNext} className="h-11 w-11 text-white">
        <SkipFwd size={30} />
      </IconButton>
      <IconButton label="Repeat" className="h-11 w-11"><Repeat size={22} /></IconButton>
    </div>
  )
}
