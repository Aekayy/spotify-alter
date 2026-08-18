import { Cover } from '@/components/ui/Cover'
import { Tag } from '@/components/ui/Chip'
import { trackById } from '@/data/tracks'
import { describe } from '@/lib/format'
import type { SavedVersion } from '@/store/library'

interface Props { version: SavedVersion; onPlay: (v: SavedVersion) => void }

export function VersionCard({ version, onPlay }: Props) {
  const track = trackById(version.trackId)
  return (
    <button
      onClick={() => onPlay(version)}
      className="group w-full rounded-(--radius-sm) p-3 text-left transition-colors duration-200 hover:bg-(--color-surface-hover)"
    >
      <Cover from={track.cover[0]} to={track.cover[1]} src={track.art} rounded="xs" className="mb-3 aspect-square w-full">
        <div className="absolute left-2 top-2">
          <Tag className="bg-black/60 text-white backdrop-blur-sm">
            {describe(version.settings).split(' · ')[0]}
          </Tag>
        </div>
      </Cover>
      <div className="truncate text-[14px] font-bold text-white">{version.name}</div>
      <div className="mt-0.5 truncate text-[12px] text-(--color-text-secondary)">
        {version.author} · {version.plays.toLocaleString()} plays
      </div>
    </button>
  )
}
