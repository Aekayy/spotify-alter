const STEPS = [
  ['01', 'Pitch moves on its own', 'A granular shifter transposes the signal without touching tempo. Two delay taps sweep in opposite directions and crossfade, so the seam never lands where you can hear it.', '−12 to +12 semitones'],
  ['02', 'Speed moves separately', 'Stretching happens on the media element rather than in the graph, because the browser already ships a good one. Drag speed and the key stays put.', '0.5× to 1.5×'],
  ['03', 'Tone and space last', 'Five filters and a generated convolution reverb sit at the end of the chain. Bass, low, mid, presence, air, then how big the room is.', '±12 dB per band'],
  ['04', 'Save the recipe, not the song', 'A saved version is four numbers, about 40 bytes. Share it and the other player applies those numbers to their own licensed copy.', '~40 bytes per version'],
]

export function HowItWorks() {
  return (
    <section id="how" className="scroll-mt-20 border-y border-[#282828] py-16 md:py-[64px]">
      <div className="shell">
        <h2 className="t-heading mb-12 max-w-[22ch] text-white">
          Four things happen between the file and your ears
        </h2>

        <div className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(([n, h, b, meta]) => (
            <div key={n} className="border-t border-[#282828] pt-5">
              <div className="mb-4 flex items-baseline justify-between">
                <span className="t-body-sm font-semibold tabular-nums text-[#1ed760]">{n}</span>
                <span className="t-caption tabular-nums text-[#6a6a6a]">{meta}</span>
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
