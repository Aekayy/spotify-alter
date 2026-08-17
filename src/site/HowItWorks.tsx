import { BRAND } from '@/brand'

const STEPS = [
  {
    n: '01',
    h: 'Pitch moves on its own',
    b: 'A granular shifter transposes the signal without touching the tempo. Two delay taps sweep in opposite directions and crossfade, so the seam never lands where you can hear it.',
    detail: '−12 to +12 semitones',
  },
  {
    n: '02',
    h: 'Speed moves separately',
    b: 'Time-stretching runs on the media element, not in the graph — the browser already ships a good one. Drag speed and the key stays put.',
    detail: '0.5× to 1.5×',
  },
  {
    n: '03',
    h: 'Tone and space last',
    b: 'Five filters and a generated convolution reverb sit at the end of the chain. Bass, low, mid, presence, air — then how big the room is.',
    detail: '±12 dB per band',
  },
  {
    n: '04',
    h: 'Save the recipe, not the song',
    b: 'A saved version is four numbers, about 40 bytes. Share it and the recipient’s player applies those numbers to their own licensed copy. No audio is ever copied.',
    detail: '~40 bytes per version',
  },
]

export function HowItWorks() {
  return (
    <section id="how" className="scroll-mt-24 border-y border-(--color-border-hairline) bg-(--color-black-800)/40 py-16 md:py-20">
      <div className="shell">
        <div className="mb-12 max-w-[60ch]">
          <p className="eyebrow mb-4 text-(--color-accent)">How it works</p>
          <h2 className="text-[28px] font-bold leading-tight tracking-[-0.02em] md:text-[36px]">
            Four things happen between the file and your ears
          </h2>
        </div>

        <div className="grid gap-x-10 gap-y-10 sm:grid-cols-2">
          {STEPS.map((s) => (
            <div key={s.n} className="border-t border-(--color-black-400) pt-5">
              <div className="mb-3 flex items-baseline justify-between">
                <span className="text-[13px] font-bold tabular-nums text-(--color-accent)">{s.n}</span>
                <span className="text-[12px] tabular-nums text-(--color-text-disabled)">{s.detail}</span>
              </div>
              <h3 className="mb-2 text-[22px] font-bold tracking-[-0.01em]">{s.h}</h3>
              <p className="max-w-[46ch] text-[15px] leading-[1.6] text-(--color-text-secondary)">{s.b}</p>
            </div>
          ))}
        </div>

        <div id="privacy" className="hairline mt-12 scroll-mt-24 rounded-[4px] bg-(--color-black-900) p-6 md:p-8">
          <h3 className="mb-3 text-[22px] font-bold tracking-[-0.01em]">
            Why this doesn&rsquo;t take anything from the artist
          </h3>
          <p className="max-w-[70ch] text-[15px] leading-[1.65] text-(--color-text-secondary)">
            {BRAND.full} never produces a new recording. It changes how an existing one is
            played back, in the moment, on your device — the same way a graphic equaliser
            has for forty years. The stream still counts. The royalty still pays. The
            recording is never copied, re-encoded, uploaded or handed to anyone else. What
            gets saved is a short list of numbers describing what you did to the dial.
          </p>
        </div>
      </div>
    </section>
  )
}
