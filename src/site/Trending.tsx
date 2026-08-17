import { useState } from 'react'
import { usePlayer } from '@/store/PlayerProvider'
import { Cover } from '@/components/ui/Cover'
import { MOODS } from '@/data/tracks'
import { Play } from '@/components/Icons'
import { cn } from '@/lib/cn'

/**
 * The reference's 6-column tile grid. Cards are bare containers — no
 * background, no border, no shadow — so the artwork carries the row.
 */
export function Trending() {
  const { tracks, selectTrack, track, community } = usePlayer()
  const [mood, setMood] = useState<string | null>(null)
  const shown = mood ? tracks.filter((t) => t.mood === mood) : tracks

  return (
    <section className="shell py-16 md:py-20">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="eyebrow mb-4 text-(--color-accent)">Sample library</p>
          <h2 className="text-[28px] font-bold leading-tight tracking-[-0.02em] md:text-[36px]">
            Start with something
          </h2>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setMood(null)}
            className={cn('h-8 rounded-[4px] px-3 text-[13px] font-medium transition-colors',
              mood === null ? 'bg-white text-black' : 'bg-(--color-surface-control) text-white hover:bg-(--color-surface-hover)')}
          >
            All
          </button>
          {MOODS.map((m) => (
            <button
              key={m}
              onClick={() => setMood(m)}
              className={cn('h-8 rounded-[4px] px-3 text-[13px] font-medium capitalize transition-colors',
                mood === m ? 'bg-white text-black' : 'bg-(--color-surface-control) text-white hover:bg-(--color-surface-hover)')}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
        {shown.map((t) => (
          <button key={t.id} onClick={() => selectTrack(t.id)} className="group text-left">
            <Cover from={t.cover[0]} to={t.cover[1]} rounded="xs" className="mb-4 aspect-square w-full">
              <span className="absolute inset-0 grid place-items-center bg-black/40 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                <span className="grid h-11 w-11 place-items-center rounded-full bg-(--color-accent) text-black">
                  <Play size={18} className="ml-[2px]" />
                </span>
              </span>
            </Cover>
            <div className={cn('truncate text-[14px] font-semibold', track.id === t.id ? 'text-(--color-accent)' : 'text-white')}>
              {t.title}
            </div>
            <div className="mt-0.5 truncate text-[14px] text-(--color-text-secondary)">{t.artist}</div>
          </button>
        ))}
      </div>

      <div className="mt-14 border-t border-(--color-border-hairline) pt-10">
        <h3 className="mb-1 text-[22px] font-bold tracking-[-0.01em]">Versions people made</h3>
        <p className="mb-6 text-[14px] text-(--color-text-secondary)">
          Settings, not files. Each one applies to your own copy of the track.
        </p>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {community.slice(0, 6).map((v) => {
            const t = tracks.find((x) => x.id === v.trackId) ?? tracks[0]
            return (
              <button
                key={v.id}
                onClick={() => selectTrack(v.trackId, v.settings)}
                className="hairline flex items-center gap-3 rounded-[4px] bg-(--color-black-800) p-3 text-left transition-colors hover:bg-(--color-surface-hover)"
              >
                <Cover from={t.cover[0]} to={t.cover[1]} rounded="xs" className="h-12 w-12 shrink-0" />
                <span className="min-w-0">
                  <span className="block truncate text-[14px] font-semibold">{v.name}</span>
                  <span className="block truncate text-[12px] text-(--color-text-secondary)">
                    {v.author} · {v.plays.toLocaleString()} plays
                  </span>
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}
