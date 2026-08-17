import { Cover } from '@/components/ui/Cover'
import { TRACKS } from '@/data/tracks'
import { COMMUNITY } from '@/store/library'
import { describe } from '@/lib/format'

/**
 * Social proof. Static by design — this is marketing copy about the product,
 * not the product's browse surface. Playback lives in the demo section and in
 * the app.
 */
export function Showcase() {
  return (
    <section className="shell py-16 md:py-20">
      <div className="mb-8 max-w-[56ch]">
        <p className="eyebrow mb-4 text-(--color-accent)">Made by listeners</p>
        <h2 className="text-[28px] font-bold leading-tight tracking-[-0.02em] md:text-[36px]">
          A version is four numbers, not a file
        </h2>
        <p className="mt-4 text-[17px] leading-[1.5] text-(--color-text-secondary)">
          When someone shares a version, they are sharing the settings. Your player applies
          them to your own copy of the track. Nothing is uploaded, nothing is downloaded,
          and the artist is paid exactly as they would be otherwise.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-6">
        {COMMUNITY.map((v) => {
          const t = TRACKS.find((x) => x.id === v.trackId) ?? TRACKS[0]
          return (
            <div key={v.id}>
              <Cover from={t.cover[0]} to={t.cover[1]} rounded="xs" className="mb-4 aspect-square w-full">
                <span className="absolute left-2 top-2 rounded-[3px] bg-black/65 px-1.5 py-[3px] text-[9px] font-bold uppercase tracking-wider text-white">
                  {describe(v.settings).split(' · ')[0]}
                </span>
              </Cover>
              <div className="truncate text-[14px] font-semibold text-white">{v.name}</div>
              <div className="mt-0.5 truncate text-[14px] text-(--color-text-secondary)">{v.author}</div>
              <div className="mt-0.5 truncate text-[12px] text-(--color-text-disabled)">
                {v.plays.toLocaleString()} plays
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
