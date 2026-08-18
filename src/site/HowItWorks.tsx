const STEPS = [
  ['01', 'Move the pitch', 'Twelve semitones either way. The tempo does not follow it.', '−12 to +12'],
  ['02', 'Change the speed', 'Slow it right down or push it along. The key stays exactly where it was.', '0.5× to 1.5×'],
  ['03', 'Shape the tone', 'Bass, low, mid, presence, air. Then how big the room sounds.', '±12 dB a band'],
  ['04', 'Keep it', 'Saved in a tap. It plays your way every time you open it.', 'About 40 bytes'],
]

export function HowItWorks() {
  return (
    <section id="how" className="scroll-mt-20 border-y border-[#282828] py-16 md:py-[64px]">
      <div className="shell">
        <p className="t-caption mb-4 font-semibold uppercase tracking-[0.14em] text-[#1ed760]">
          How it works
        </p>
        <h2 className="t-heading mb-3 max-w-[18ch] text-white">Four moves, one screen</h2>
        <p className="t-body mb-12 max-w-[46ch] text-[#a7a7a7]">
          Nothing to set up. The controls sit inside the song you are already playing.
        </p>

        <div className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(([n, h, b, meta]) => (
            <div key={n} className="border-t border-[#282828] pt-5">
              <div className="mb-4 flex items-baseline justify-between">
                <span className="t-body-sm font-semibold tabular-nums text-[#1ed760]">{n}</span>
                <span className="t-caption tabular-nums text-[#a7a7a7]">{meta}</span>
              </div>
              <h3 className="t-body mb-2 font-semibold text-white">{h}</h3>
              <p className="t-body-sm text-[#a7a7a7]">{b}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
