import { BRAND } from '@/brand'
import { MobileFidelity, DesktopFidelity } from './Fidelity'

const META = [
  ['Role', 'Lead Product Designer'],
  ['Scope', 'Concept feature, end to end'],
  ['Time', 'Twelve weeks, own time'],
  ['Output', 'Figma system, working build'],
]

const DECISIONS = [
  {
    n: '01',
    call: 'A version is a recipe, not a file',
    instead: 'Exporting altered audio',
    why: 'Four numbers, about forty bytes. Nothing is copied, so the stream still reports and the artist is still paid. Exporting audio would have made this a piracy conversation on day one.',
  },
  {
    n: '02',
    call: 'Pitch and speed move independently',
    instead: 'One combined vibe dial',
    why: 'A single dial is simpler to build and simpler to explain. It is also wrong. People want slower without deeper, and coupling the two takes away the exact control they came for.',
  },
  {
    n: '03',
    call: 'The original is always one tap away',
    instead: 'Replacing the track with your version',
    why: 'Ownership only feels safe when it is reversible. If your edit cannot be undone in one tap, you stop experimenting.',
  },
  {
    n: '04',
    call: 'Green stays the artist. The listener gets no new colour',
    instead: 'A second brand colour for altered versions',
    why: 'I built it with violet first. It read as a different product bolted onto Spotify. One accent, and the difference carries on labels instead.',
  },
  {
    n: '05',
    call: 'The control sits under the artwork',
    instead: 'A separate Altered mode',
    why: 'A mode has to be discovered, entered and remembered. Under the artwork it sits in the one place every listener already looks.',
  },
]

const LEARNED = [
  ['The constraint was the brief',
   'Finding out that playback cannot be read did not shrink the project. It produced the recipe idea, which is the only reason the feature is defensible.'],
  ['Measuring beat arguing',
   'I claimed pitch and speed were independent. Then I measured it and found the shifter was wrong in one direction. Opinions do not survive a test harness, which is the point of one.'],
  ['Naming is design work',
   'Altered read like a rival to Spotify. Alter is a verb, so it describes what the listener does. Same feature, completely different reception.'],
]

/**
 * The case study. Structured to be skimmed first and read second: every block
 * answers one question, and the artifacts do the explaining that prose would
 * otherwise have to.
 */
export function CaseStudy() {
  return (
    <section id="case" className="scroll-mt-20 border-y border-[#282828] bg-[#0d0d0d] py-16 md:py-[64px]">
      <div className="shell">

        {/* ── intro ── */}
        <div className="max-w-[62ch]">
          <p className="t-caption mb-4 font-semibold uppercase tracking-[0.14em] text-[#1ed760]">
            Case study
          </p>
          <h2 className="t-heading text-white">
            Owning a song you do not own
          </h2>
          <p className="t-body mt-6 text-[#a7a7a7]">
            {BRAND.full} started as one line in a notebook: people already slow songs down,
            they just have to leave Spotify to do it. This is how that line became a design
            system, a defensible rights argument and a working audio engine.
          </p>
        </div>

        <dl className="mt-10 grid grid-cols-2 gap-x-8 gap-y-6 border-t border-[#282828] pt-8 sm:grid-cols-4">
          {META.map(([k, v]) => (
            <div key={k}>
              <dt className="t-caption font-semibold uppercase tracking-[0.1em] text-[#a7a7a7]">{k}</dt>
              <dd className="t-body-sm mt-1.5 font-semibold text-white">{v}</dd>
            </div>
          ))}
        </dl>

        {/* ── problem ── */}
        <div className="mt-16 grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
          <div>
            <p className="t-caption mb-4 font-semibold uppercase tracking-[0.14em] text-[#1ed760]">
              The problem
            </p>
            <h3 className="t-heading-sm max-w-[20ch] text-white">
              People already alter music. Somewhere else
            </h3>
          </div>
          <div className="grid gap-5">
            {[
              ['Slowed edits are a genre now', 'Sped up and slowed versions pull enormous numbers on video platforms. The demand is settled.'],
              ['Every one of them is a re-upload', 'Which pays whoever uploaded it, not the artist who made it.'],
              ['Spotify already has the tools', 'An equaliser exists in settings. It is buried, global, and cannot be saved per song.'],
            ].map(([h, b]) => (
              <div key={h} className="border-t border-[#282828] pt-4">
                <div className="t-body font-semibold text-white">{h}</div>
                <p className="t-body-sm mt-1.5 text-[#a7a7a7]">{b}</p>
              </div>
            ))}
            <p className="t-body mt-2 text-white">
              The demand is proven. The plumbing is what is missing.
            </p>
          </div>
        </div>

        {/* ── constraint ── */}
        <div className="mt-16 rounded-[4px] border border-[#282828] bg-[#121212] p-6 md:p-9">
          <p className="t-caption mb-4 font-semibold uppercase tracking-[0.14em] text-[#1ed760]">
            The constraint
          </p>
          <h3 className="t-heading-sm max-w-[24ch] text-white">
            The constraint that nearly killed it
          </h3>
          <div className="mt-6 grid gap-8 lg:grid-cols-2">
            <p className="t-body-sm text-[#a7a7a7]">
              Spotify&rsquo;s playback SDK does not expose raw audio, and it never will. That is
              what makes the licensing work. You cannot process a stream you are not allowed
              to read, so this could never be a web app sitting on top of Spotify.
            </p>
            <p className="t-body-sm text-[#a7a7a7]">
              So the feature has to live inside the native client, below the decryption
              boundary, where the decoded buffer already exists. That single fact produced
              the recipe idea, the sharing model and the entire rights argument. The
              constraint turned out to be the brief.
            </p>
          </div>
        </div>

        {/* ── decisions ── */}
        <div className="mt-16">
          <p className="t-caption mb-4 font-semibold uppercase tracking-[0.14em] text-[#1ed760]">
            Decisions
          </p>
          <h3 className="t-heading-sm mb-10 max-w-[22ch] text-white">
            Five calls and what I rejected
          </h3>

          <div className="grid gap-0">
            {DECISIONS.map((d) => (
              <div key={d.n} className="grid gap-3 border-t border-[#282828] py-6 lg:grid-cols-[3rem_1.1fr_1.4fr] lg:gap-8">
                <div className="t-body-sm font-semibold tabular-nums text-[#1ed760]">{d.n}</div>
                <div>
                  <div className="t-body font-semibold text-white">{d.call}</div>
                  <div className="t-body-sm mt-2 text-[#a7a7a7]">
                    Instead of: {d.instead}
                  </div>
                </div>
                <p className="t-body-sm text-[#a7a7a7]">{d.why}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ── process ── */}
        <div className="mt-16">
          <p className="t-caption mb-4 font-semibold uppercase tracking-[0.14em] text-[#1ed760]">
            The process
          </p>
          <h3 className="t-heading-sm mb-4 max-w-[26ch] text-white">
            Grey boxes first, colour last
          </h3>
          <p className="t-body mb-10 max-w-[52ch] text-[#a7a7a7]">
            Every screen went through the same three passes. Wireframes to argue about
            placement, greyscale to check the hierarchy survives without colour, then
            production tokens.
          </p>

          <div className="mb-4 t-caption font-semibold uppercase tracking-[0.1em] text-white">Mobile</div>
          <MobileFidelity variant="sheet" />

          <div className="mb-4 mt-14 t-caption font-semibold uppercase tracking-[0.1em] text-white">Desktop</div>
          <DesktopFidelity />

          <p className="t-body-sm mt-8 max-w-[60ch] text-[#a7a7a7]">
            The greyscale pass is the one that earns its place. If a layout only works
            because something is green, it does not work. Two screens failed that test and
            were rebuilt before any colour went near them.
          </p>
        </div>

        {/* ── outro ── */}
        <div className="mt-16 border-t border-[#282828] pt-12">
          <p className="t-caption mb-4 font-semibold uppercase tracking-[0.14em] text-[#1ed760]">
            What I took from it
          </p>
          <h3 className="t-heading-sm mb-10 max-w-[22ch] text-white">Three things I did not expect</h3>

          <div className="grid gap-8 sm:grid-cols-3">
            {LEARNED.map(([h, b]) => (
              <div key={h}>
                <div className="t-body font-semibold text-white">{h}</div>
                <p className="t-body-sm mt-2 text-[#a7a7a7]">{b}</p>
              </div>
            ))}
          </div>

          <p className="t-body mt-12 max-w-[58ch] text-[#a7a7a7]">
            The best part was that this one refused to stay a mockup. Building the engine
            forced decisions the Figma file let me avoid, and hearing a track drop two
            semitones while the tempo held still is the moment the idea stopped being a
            pitch and started being a product. That is the fun part of the job, and it does
            not happen in a static file.
          </p>
        </div>
      </div>
    </section>
  )
}
