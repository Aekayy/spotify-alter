import { useState } from 'react'
import { Chip } from '@/components/ui/Chip'
import { VersionCard } from '@/components/library/VersionCard'
import { usePlayer } from '@/store/PlayerProvider'
import { Gear, Sparkle } from '@/components/Icons'

type Mode = 'original' | 'altered'

export function AlteredHome() {
  const { community, library, playVersion, selectTrack, tracks } = usePlayer()
  const [mode, setMode] = useState<Mode>('altered')

  const shelves = [
    { title: 'Trending right now', sub: 'Most played versions this week', items: community.slice(0, 4) },
    { title: 'Because you saved a version', sub: 'From people with taste like yours', items: community.slice(2, 6) },
  ]

  return (
    <div className="animate-rise px-4 pb-6 pt-4 md:px-6">
      <header className="mb-5 flex items-start justify-between">
        <div>
          <h1 className="text-[28px] font-extrabold leading-none tracking-[-0.02em]">Altered</h1>
          <p className="mt-1.5 text-[13px] text-[--color-text-secondary]">
            Versions made by people, not algorithms
          </p>
        </div>
        <button aria-label="Settings" className="p-1.5 text-[--color-text-secondary] hover:text-white">
          <Gear size={22} />
        </button>
      </header>

      <div className="mb-6 flex gap-2">
        <Chip selected={mode === 'original'} onClick={() => setMode('original')}>Original</Chip>
        <Chip selected={mode === 'altered'} onClick={() => setMode('altered')}>
          <Sparkle size={13} /> Altered
        </Chip>
      </div>

      {mode === 'original' ? (
        <section>
          <h2 className="mb-3 text-[20px] font-extrabold tracking-[-0.01em]">Your music</h2>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
            {tracks.map((t) => (
              <button
                key={t.id}
                onClick={() => selectTrack(t.id)}
                className="group rounded-[--radius-sm] p-3 text-left transition-colors hover:bg-[--color-surface-hover]"
              >
                <div
                  className="mb-3 aspect-square w-full rounded-[4px]"
                  style={{ backgroundImage: `linear-gradient(145deg, ${t.cover[0]}, ${t.cover[1]})` }}
                />
                <div className="truncate text-[14px] font-bold">{t.title}</div>
                <div className="mt-0.5 truncate text-[12px] text-[--color-text-secondary]">{t.artist}</div>
              </button>
            ))}
          </div>
        </section>
      ) : (
        <div className="grid gap-7">
          {library.length > 0 && (
            <section>
              <h2 className="mb-3 text-[20px] font-extrabold tracking-[-0.01em]">Made by you</h2>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
                {library.slice(0, 4).map((v) => (
                  <VersionCard key={v.id} version={v} onPlay={playVersion} />
                ))}
              </div>
            </section>
          )}

          {shelves.map((shelf) => (
            <section key={shelf.title}>
              <div className="mb-3 flex items-end justify-between">
                <div>
                  <h2 className="text-[20px] font-extrabold tracking-[-0.01em]">{shelf.title}</h2>
                  <p className="mt-0.5 text-[12px] text-[--color-text-secondary]">{shelf.sub}</p>
                </div>
                <button className="shrink-0 text-[12px] font-bold text-[--color-text-secondary] hover:text-white">
                  Show all
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
                {shelf.items.map((v) => (
                  <VersionCard key={v.id} version={v} onPlay={playVersion} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}
