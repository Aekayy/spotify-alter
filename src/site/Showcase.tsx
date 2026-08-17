import { TRACKS } from '@/data/tracks'
import { Cover } from '@/components/ui/Cover'
import { PhoneFrame } from './mockups/PhoneFrame'
import { LibraryScreen } from './mockups/Screens'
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
        <p className="t-caption mb-4 text-center font-semibold uppercase tracking-[0.14em] text-[#1ed760]">
          Made by listeners
        </p>
        <h2 className="t-heading-sm mx-auto mb-3 max-w-[24ch] text-center text-white">
          Versions, not files
        </h2>
        <p className="t-body mx-auto mb-9 max-w-[50ch] text-center text-[#a7a7a7]">
          Every one of these is four numbers. Play one and it applies to your own copy
          of the track.
        </p>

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

        <div className="mt-16 grid items-center gap-12 lg:grid-cols-[auto_1fr] lg:gap-16">
          <div className="mx-auto lg:mx-0">
            <PhoneFrame scale={0.52}><LibraryScreen /></PhoneFrame>
          </div>
          <div>
            <p className="t-caption mb-4 font-semibold uppercase tracking-[0.14em] text-[#1ed760]">
              Your library
            </p>
            <h3 className="t-heading-sm max-w-[18ch] text-white">Everything you keep, in one place</h3>
            <p className="t-body mt-5 max-w-[42ch] text-[#a7a7a7]">
              Saved versions sit alongside your playlists. Open one and it plays your way.
              Switch back to the original whenever you like.
            </p>
            <button
              onClick={() => document.getElementById('try')?.scrollIntoView({ behavior: 'smooth' })}
              className="btn btn-white btn-lg mt-8"
            >
              Make one of your own
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
