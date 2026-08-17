import { BRAND } from '@/brand'
import { TRACKS } from '@/data/tracks'
import { Cover } from '@/components/ui/Cover'
import { COMMUNITY } from '@/store/library'
import { describe } from '@/lib/format'

/**
 * The reference's Trending Grid: centred subheading, six columns, 16px gutters,
 * bare cards, centred filled button beneath.
 */
export function Showcase() {
  const cards = [...COMMUNITY, ...COMMUNITY].slice(0, 12)
  return (
    <section className="py-16 md:py-[64px]">
      <div className="shell">
        <h2 className="t-sub mx-auto mb-8 max-w-[52ch] text-center text-white">
          Hear what listeners are making in the {BRAND.feature} community
        </h2>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {cards.map((v, i) => {
            const t = TRACKS.find((x) => x.id === v.trackId) ?? TRACKS[0]
            return (
              <div key={`${v.id}-${i}`}>
                <Cover from={t.cover[0]} to={t.cover[1]} src={t.art} alt={`${t.title} by ${t.artist}`}
                  rounded="xs" className="mb-4 aspect-square w-full">
                  <span className="t-caption absolute left-2 top-2 rounded-[4px] bg-black/65 px-1.5 py-[2px] font-semibold uppercase tracking-wider text-white">
                    {describe(v.settings).split(' · ')[0]}
                  </span>
                </Cover>
                <div className="t-body-sm truncate font-semibold text-white">{v.name}</div>
                <div className="t-body-sm truncate text-[#a7a7a7]">{v.author}</div>
              </div>
            )
          })}
        </div>

        <div className="mt-10 text-center">
          <button
            onClick={() => document.getElementById('try')?.scrollIntoView({ behavior: 'smooth' })}
            className="btn btn-white btn-lg"
          >
            Make your own version
          </button>
        </div>
      </div>
    </section>
  )
}
