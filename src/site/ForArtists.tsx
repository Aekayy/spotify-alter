import { BRAND } from '@/brand'

const FACTS = [
  ['The stream counts', 'A customised play reports exactly like any other.'],
  ['The royalty is unchanged', 'Same stream, same rate, same payout.'],
  ['No new recording exists', 'Nothing is re-encoded, stored or uploaded. Playback changes on the device, in the moment.'],
  ['Nothing can be passed on', 'A shared version is settings. It needs the listener’s own licence to play.'],
]

export function ForArtists() {
  return (
    <section id="artists" className="scroll-mt-20 py-16 md:py-[64px]">
      <div className="shell grid gap-12 lg:grid-cols-[1fr_1.15fr]">
        <div>
          <p className="t-caption mb-4 font-semibold uppercase tracking-[0.14em] text-(--accent-ink)">
            For artists and rights holders
          </p>
          <h2 className="t-heading max-w-[16ch] text-(--ink)">Every play still pays</h2>
          <p className="t-body mt-6 max-w-[44ch] text-(--ink-muted)">
            Listeners have shaped playback for forty years. Tone controls, turntable speed,
            the equaliser already in this app. {BRAND.full} makes that precise. It does not
            make it shareable as audio.
          </p>
        </div>
        <dl className="grid gap-x-8 gap-y-8 sm:grid-cols-2">
          {FACTS.map(([h, b]) => (
            <div key={h} className="border-t border-(--line) pt-5">
              <dt className="t-body mb-2 font-semibold text-(--ink)">{h}</dt>
              <dd className="t-body-sm text-(--ink-muted)">{b}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
