import { BRAND } from '@/brand'

const FACTS = [
  ['The stream still counts', 'A customised play is a play. It reports identically to any other.'],
  ['The royalty is unchanged', 'Payout is calculated from the same stream, at the same rate.'],
  ['No derivative work is created', 'Nothing is re-encoded or stored. Playback is altered in the moment, on the listener’s device.'],
  ['Nothing is redistributable', 'A shared version carries settings only. It cannot play without the recipient’s own licensed access.'],
]

export function ForArtists() {
  return (
    <section id="artists" className="scroll-mt-20 py-16 md:py-[64px]">
      <div className="shell grid gap-12 lg:grid-cols-[1fr_1.15fr]">
        <div>
          <h2 className="t-heading max-w-[18ch] text-white">
            An equaliser, not a remix tool
          </h2>
          <p className="t-body mt-6 max-w-[44ch] text-[#a7a7a7]">
            Listeners have adjusted playback for forty years — tone controls, speed on a
            turntable, the equaliser already in this app. {BRAND.full} makes that adjustment
            precise and repeatable. It does not make it distributable.
          </p>
        </div>
        <dl className="grid gap-x-8 gap-y-8 sm:grid-cols-2">
          {FACTS.map(([h, b]) => (
            <div key={h} className="border-t border-[#282828] pt-5">
              <dt className="t-body mb-2 font-semibold text-white">{h}</dt>
              <dd className="t-body-sm text-[#a7a7a7]">{b}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
