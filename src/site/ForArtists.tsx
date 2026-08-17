import { BRAND } from '@/brand'

const FACTS = [
  ['The stream still counts', 'A customised play is a play. It reports identically to any other.'],
  ['The royalty is unchanged', 'Payout is calculated from the same stream, at the same rate.'],
  ['No derivative work is created', 'Nothing is re-encoded or stored. Playback is altered in the moment, on the listener’s device.'],
  ['Nothing is redistributable', 'A shared version carries settings only. It cannot play without the recipient’s own licensed access.'],
]

export function ForArtists() {
  return (
    <section id="artists" className="scroll-mt-24 border-t border-(--color-border-hairline) py-16 md:py-20">
      <div className="shell grid gap-12 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <p className="eyebrow mb-4 text-(--color-accent)">For artists and rights holders</p>
          <h2 className="text-[28px] font-bold leading-tight tracking-[-0.02em] md:text-[36px]">
            This is an equaliser, not a remix tool
          </h2>
          <p className="mt-5 max-w-[46ch] text-[17px] leading-[1.55] text-(--color-text-secondary)">
            Listeners have adjusted playback for forty years — tone controls, speed on a
            turntable, the equaliser already in this app. {BRAND.full} makes that adjustment
            precise and repeatable. It does not make it distributable.
          </p>
        </div>

        <dl className="grid gap-x-8 gap-y-7 sm:grid-cols-2">
          {FACTS.map(([h, b]) => (
            <div key={h} className="border-t border-(--color-black-400) pt-4">
              <dt className="mb-1.5 text-[15px] font-bold">{h}</dt>
              <dd className="text-[14px] leading-[1.6] text-(--color-text-secondary)">{b}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
