import { Cover } from '@/components/ui/Cover'
import { Tag } from '@/components/ui/Chip'
import { DotsV } from '@/components/Icons'
import { trackById } from '@/data/tracks'
import { describe, signed } from '@/lib/format'
import type { SavedVersion } from '@/store/library'

interface Props {
  version: SavedVersion
  onPlay: (v: SavedVersion) => void
  playing?: boolean
  showAuthor?: boolean
}

/** Spotify list row: transparent, 48px art at 4px radius, ••• on the right. */
export function VersionRow({ version, onPlay, playing, showAuthor = true }: Props) {
  const track = trackById(version.trackId)
  return (
    <div className="group flex items-center gap-3 rounded-[4px] px-2 py-2 transition-colors hover:bg-white/[0.07]">
      <button onClick={() => onPlay(version)} className="shrink-0" aria-label={`Play ${version.name}`}>
        <Cover from={track.cover[0]} to={track.cover[1]} src={track.art} rounded="xs" className="h-12 w-12" />
      </button>

      <button onClick={() => onPlay(version)} className="min-w-0 flex-1 text-left">
        <div className="flex items-center gap-2">
          <span className={`truncate text-[15px] font-semibold ${playing ? 'text-(--color-accent)' : 'text-white'}`}>
            {version.name}
          </span>
          {version.settings.pitch !== 0 && <Tag>{signed(version.settings.pitch)}</Tag>}
        </div>
        <div className="mt-0.5 truncate text-[13px] text-(--color-text-secondary)">
          {showAuthor ? `${version.author} · ` : ''}{describe(version.settings)}
        </div>
      </button>

      <button
        aria-label="More options"
        className="shrink-0 p-1.5 text-(--color-text-secondary) opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
      >
        <DotsV size={18} />
      </button>
    </div>
  )
}
