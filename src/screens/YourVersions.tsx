import { Cover } from '@/components/ui/Cover'
import { IconButton } from '@/components/ui/Button'
import { Download, Dots, Play, Share, Shuffle } from '@/components/Icons'
import { VersionRow } from '@/components/library/VersionRow'
import { usePlayer } from '@/store/PlayerProvider'

export function YourVersions() {
  const { library, community, playVersion, track } = usePlayer()
  const items = library.length ? library : []

  return (
    <div className="animate-rise pb-6">
      <div
        className="px-4 pb-6 pt-8 md:px-6"
        style={{ backgroundImage: `linear-gradient(180deg, ${track.cover[0]}55, transparent 92%)` }}
      >
        <div className="mx-auto mb-6 w-[148px] md:mx-0">
          <Cover from={track.cover[0]} to={track.cover[1]} src={track.art} rounded="xs" shadow className="aspect-square w-full" />
        </div>
        <h1 className="text-[32px] font-extrabold leading-none tracking-[-0.02em]">Your versions</h1>
        <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-(--color-text-secondary)">
          <span className="inline-block h-5 w-5 rounded-full bg-(--color-accent)" />
          <span className="font-semibold text-white">You</span>
          <span aria-hidden>·</span>
          <span>{items.length} version{items.length === 1 ? '' : 's'}</span>
        </p>
      </div>

      <div className="flex items-center gap-5 px-4 pb-4 md:px-6">
        <IconButton label="Share"><Share size={22} /></IconButton>
        <IconButton label="Download"><Download size={22} /></IconButton>
        <IconButton label="More options"><Dots size={22} /></IconButton>
        <div className="ml-auto flex items-center gap-4">
          <IconButton label="Shuffle"><Shuffle size={22} /></IconButton>
          <button
            aria-label="Play"
            onClick={() => items[0] && playVersion(items[0])}
            disabled={!items.length}
            className="grid h-14 w-14 place-items-center rounded-full bg-(--color-accent) text-black transition-transform hover:scale-[1.06] active:scale-[0.94] disabled:opacity-40"
          >
            <Play size={24} className="ml-[2px]" />
          </button>
        </div>
      </div>

      <div className="px-2 md:px-4">
        {items.length === 0 ? (
          <div className="mx-2 rounded-(--radius-sm) border border-(--color-border-hairline) px-5 py-10 text-center">
            <p className="text-[15px] font-bold">Nothing saved yet</p>
            <p className="mx-auto mt-1.5 max-w-[38ch] text-[13px] leading-relaxed text-(--color-text-secondary)">
              Open any track, tap <span className="text-white">Make it yours</span>, move something,
              then save. Your versions land here.
            </p>
          </div>
        ) : (
          items.map((v) => <VersionRow key={v.id} version={v} onPlay={playVersion} showAuthor={false} />)
        )}

        <h2 className="mb-2 mt-8 px-2 text-[20px] font-extrabold tracking-[-0.01em]">From other listeners</h2>
        {community.map((v) => <VersionRow key={v.id} version={v} onPlay={playVersion} />)}
      </div>
    </div>
  )
}
