import { Cover } from '@/components/ui/Cover'
import { IconButton } from '@/components/ui/Button'
import { Tag } from '@/components/ui/Chip'
import { ChevronDown, ChevronRight, Dots, Heart, Sliders, Sparkle } from '@/components/Icons'
import { Scrubber } from '@/components/player/Scrubber'
import { Transport } from '@/components/player/Transport'
import { OriginalOrYours } from '@/components/player/OriginalOrYours'
import { Spectrum } from '@/components/vibe/Spectrum'
import { usePlayer } from '@/store/PlayerProvider'
import { describe } from '@/lib/format'
import { isNeutral } from '@/audio/types'

interface Props { onClose: () => void; onOpenVibe: () => void }

export function NowPlaying({ onClose, onOpenVibe }: Props) {
  const {
    track, playing, toggle, next, prev, time, duration, seek,
    settings, rendering, setRendering, analyser,
  } = usePlayer()

  const customised = !isNeutral(settings)
  const altered = customised && rendering === 'yours'

  return (
    <div className="relative flex h-full flex-col overflow-hidden">
      {/* ambient wash pulled from the cover, exactly as Spotify does */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[62%]"
        style={{
          backgroundImage: `linear-gradient(180deg, ${track.cover[0]}88 0%, ${track.cover[1]}33 42%, transparent 100%)`,
        }}
      />

      <header className="relative z-10 flex items-center justify-between px-5 pt-4">
        <IconButton label="Close" onClick={onClose} className="h-9 w-9 text-white">
          <ChevronDown size={22} />
        </IconButton>
        <div className="text-center">
          <div className="text-[10px] font-bold uppercase tracking-[0.1em] text-(--color-text-secondary)">
            {altered ? 'Playing your version' : 'Playing from album'}
          </div>
          <div className="text-[12px] font-semibold text-white">{track.album}</div>
        </div>
        <IconButton label="More options" className="h-9 w-9 text-white"><Dots size={22} /></IconButton>
      </header>

      <div className="scroll-y relative z-10 flex flex-1 flex-col justify-end gap-6 px-6 pb-8 pt-6">
        <div className="mx-auto w-full max-w-[360px]">
          <Cover from={track.cover[0]} to={track.cover[1]} src={track.art} rounded="sm" shadow
            className="aspect-square w-full"
          >
            {altered && (
              <div className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-(--radius-pill) bg-black/65 px-2.5 py-1 backdrop-blur-sm">
                <Sparkle size={12} className="text-(--color-accent)" />
                <span className="text-[10px] font-bold uppercase tracking-[0.08em] text-white">Your version</span>
              </div>
            )}
          </Cover>
        </div>

        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h1 className="flex items-center gap-2 truncate text-[24px] font-extrabold leading-tight tracking-[-0.02em]">
              {track.title}
              {altered && settings.pitch !== 0 && <Tag>{describe(settings).split(' · ')[0]}</Tag>}
            </h1>
            <p className="mt-0.5 truncate text-[15px] text-(--color-text-secondary)">
              {altered ? `${track.artist} · altered by you` : track.artist}
            </p>
          </div>
          <IconButton label="Save to your library" className="mt-1 h-9 w-9"><Heart size={22} /></IconButton>
        </div>

        <Scrubber time={time} duration={duration} onSeek={seek} />

        {customised && (
          <OriginalOrYours value={rendering} onChange={setRendering} />
        )}

        <Transport playing={playing} onToggle={toggle} onNext={next} onPrev={prev} />

        {playing && (
          <div className="px-1 opacity-60">
            <Spectrum analyser={analyser} bars={32} />
          </div>
        )}

        <button
          onClick={onOpenVibe}
          className="flex items-center gap-3 rounded-(--radius-sm) bg-(--color-surface-control) px-4 py-3.5 text-left transition-colors hover:bg-(--color-surface-hover)"
        >
          <Sliders size={20} className="shrink-0 text-(--color-accent)" />
          <span className="min-w-0 flex-1">
            <span className="block text-[14px] font-bold">
              {customised ? 'Edit this version' : 'Make it yours'}
            </span>
            <span className="block truncate text-[12px] text-(--color-text-secondary)">
              {customised ? describe(settings) : 'Pitch, speed and tone. Save it to your library.'}
            </span>
          </span>
          <ChevronRight size={18} className="shrink-0 text-(--color-text-secondary)" />
        </button>
      </div>
    </div>
  )
}
