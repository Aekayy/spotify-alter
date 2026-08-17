import { BRAND } from '@/brand'
import { PhoneMockup } from './DeviceMockup'
import { usePlayer } from '@/store/PlayerProvider'
import { TRACKS } from '@/data/tracks'

/**
 * The single light band that breaks the dark page — straight from the
 * reference. Device mockups left, copy and store badges right.
 */
export function MobileBand() {
  const { track } = usePlayer()
  const second = TRACKS.find((t) => t.id !== track.id) ?? TRACKS[1]

  return (
    <section className="bg-(--color-bone) py-16 text-[#121212] md:py-20">
      <div className="shell grid items-center gap-12 lg:grid-cols-[1.1fr_1fr]">
        <div className="relative h-[470px] overflow-hidden md:h-[520px]">
          <div className="absolute left-[46%] top-6 hidden md:block">
            <PhoneMockup track={second} scale={0.5} />
          </div>
          <div className="absolute left-0 top-0">
            <PhoneMockup track={track} altered scale={0.54} />
          </div>
        </div>

        <div>
          <p className="eyebrow mb-4 text-[#5b5b5b]">On your phone</p>
          <h2 className="text-[30px] font-light leading-[1.1] tracking-[-0.02em] md:text-[42px]">
            Every version follows you
          </h2>
          <p className="mt-5 max-w-[46ch] text-[17px] leading-[1.55] text-[#3d3d3d]">
            Save a version on the desktop and it is already there on mobile, because a
            version is four numbers rather than a file. Nothing to sync, nothing to
            download, nothing to re-encode.
          </p>

          <ul className="mt-7 grid max-w-[46ch] gap-3.5">
            {[
              ['Flip in one tap', 'The original is never more than a tap away.'],
              ['Works offline', 'Settings apply locally — no round trip.'],
              ['Nothing to manage', 'No extra storage, no duplicate library.'],
            ].map(([h, b]) => (
              <li key={h} className="flex gap-3">
                <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#121212]" />
                <span>
                  <span className="block text-[15px] font-semibold">{h}</span>
                  <span className="block text-[14px] leading-relaxed text-[#5b5b5b]">{b}</span>
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-wrap gap-3">
            {['App Store', 'Google Play'].map((s) => (
              <span key={s} className="inline-flex h-12 items-center gap-2.5 rounded-[4px] bg-black px-4 text-white">
                <span className="text-[20px] leading-none">{s === 'App Store' ? '' : '▶'}</span>
                <span className="leading-tight">
                  <span className="block text-[9px] uppercase tracking-wide text-[#c9c9c9]">Part of</span>
                  <span className="block text-[14px] font-semibold">{BRAND.host} on {s}</span>
                </span>
              </span>
            ))}
          </div>
          <p className="mt-3 text-[12px] text-[#7a7a7a]">
            {BRAND.feature} ships inside the {BRAND.host} app — there is no separate download.
          </p>
        </div>
      </div>
    </section>
  )
}
