import { useState } from 'react'
import { usePlayer } from '@/store/PlayerProvider'
import { VersionRow } from '@/components/library/VersionRow'
import { Search as SearchIcon } from '@/components/Icons'
import { trackById } from '@/data/tracks'

export function Search() {
  const { community, library, playVersion, tracks, selectTrack } = usePlayer()
  const [q, setQ] = useState('')
  const needle = q.trim().toLowerCase()

  const versions = [...library, ...community].filter((v) =>
    !needle || v.name.toLowerCase().includes(needle) ||
    trackById(v.trackId).artist.toLowerCase().includes(needle))

  const matchedTracks = tracks.filter((t) =>
    !needle || t.title.toLowerCase().includes(needle) || t.artist.toLowerCase().includes(needle))

  return (
    <div className="animate-rise px-4 pb-6 pt-4 md:px-6">
      <h1 className="mb-4 text-[28px] font-extrabold leading-none tracking-[-0.02em]">Search</h1>

      <label className="relative mb-6 block">
        <SearchIcon size={20} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-black" />
        <span className="sr-only">Search versions and artists</span>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Versions, artists, or moods"
          className="h-12 w-full rounded-[4px] bg-white pl-11 pr-4 text-[15px] font-medium text-black placeholder:text-[#5b5b5b] focus:outline-none"
        />
      </label>

      {matchedTracks.length > 0 && (
        <section className="mb-7">
          <h2 className="mb-2 text-[18px] font-extrabold tracking-[-0.01em]">Tracks</h2>
          <div className="grid gap-1">
            {matchedTracks.map((t) => (
              <button
                key={t.id}
                onClick={() => selectTrack(t.id)}
                className="flex items-center gap-3 rounded-[4px] px-2 py-2 text-left transition-colors hover:bg-white/[0.07]"
              >
                <div
                  className="h-12 w-12 shrink-0 rounded-[4px]"
                  style={{ backgroundImage: `linear-gradient(145deg, ${t.cover[0]}, ${t.cover[1]})` }}
                />
                <span className="min-w-0">
                  <span className="block truncate text-[15px] font-semibold">{t.title}</span>
                  <span className="block truncate text-[13px] text-[--color-text-secondary]">{t.artist}</span>
                </span>
              </button>
            ))}
          </div>
        </section>
      )}

      <section>
        <h2 className="mb-2 text-[18px] font-extrabold tracking-[-0.01em]">Versions</h2>
        {versions.length === 0
          ? <p className="px-2 py-6 text-[13px] text-[--color-text-secondary]">Nothing matches “{q}”.</p>
          : versions.map((v) => <VersionRow key={v.id} version={v} onPlay={playVersion} />)}
      </section>
    </div>
  )
}
