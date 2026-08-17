import { BRAND } from '@/brand'
import { PhoneMockup } from './DeviceMockup'
import { TRACKS } from '@/data/tracks'

/**
 * The single light band breaking the dark page, per the reference:
 * device mockups left, heading at 36px light weight, body copy, store badges.
 */
export function MobileBand() {
  return (
    <section className="bg-[#f2f2f2] py-16 text-[#121212] md:py-[64px]">
      <div className="shell grid items-center gap-12 lg:grid-cols-[1.05fr_1fr]">
        <div className="relative h-[430px] overflow-hidden md:h-[500px]">
          <div className="absolute left-[42%] top-8 hidden md:block">
            <PhoneMockup track={TRACKS[2]} scale={0.48} />
          </div>
          <div className="absolute left-0 top-0">
            <PhoneMockup track={TRACKS[0]} altered scale={0.52} />
          </div>
        </div>

        <div>
          <h2 className="t-heading max-w-[16ch] text-[#121212]">Never stop listening</h2>
          <p className="t-body mt-5 max-w-[44ch] text-[#121212]">
            Save a version on the desktop and it is already on your phone, because a version
            is four numbers rather than a file. Nothing to sync, nothing to download.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            {['App Store', 'Google Play'].map((s) => (
              <span key={s} className="inline-flex h-12 items-center gap-2.5 rounded-[4px] bg-black px-4 text-white">
                <span className="leading-tight">
                  <span className="block text-[9px] uppercase tracking-wide text-[#cccccc]">Part of {BRAND.host} on</span>
                  <span className="t-body-sm block font-semibold">{s}</span>
                </span>
              </span>
            ))}
          </div>
          <p className="t-caption mt-3 text-[#666666]">
            {BRAND.feature} ships inside the {BRAND.host} app — there is no separate download.
          </p>
        </div>
      </div>
    </section>
  )
}
