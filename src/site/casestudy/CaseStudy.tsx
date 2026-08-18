import { BRAND } from '@/brand'
import { MobileFidelity, DesktopFidelity } from './Fidelity'
import { AffinityMap, JourneyMap, TaskFlow, InfoArchitecture, DesignSystemBoard } from './Artifacts'
import { SectionNav, type Section } from './SectionNav'

const SECTIONS: Section[] = [
  ['case-problem', 'The problem'],
  ['case-research', 'Research'],
  ['case-journey', 'Journey'],
  ['case-constraint', 'The constraint'],
  ['case-decisions', 'Decisions'],
  ['case-ia', 'Architecture'],
  ['case-flow', 'Task flow'],
  ['case-process', 'Fidelity'],
  ['case-system', 'Design system'],
  ['case-outro', 'What I learned'],
]

const META = [
  ['Role', 'Product Designer'],
  ['Scope', 'Concept feature, end to end'],
  ['Time', '12 weeks'],
  ['Output', 'Figma system, working build'],
]

const DECISIONS = [
  {
    n: '01',
    call: 'A version is a recipe, not a file',
    instead: 'Exporting altered audio',
    why: 'A saved version is just four numbers. Nothing is copied, so the play still counts and the artist is still paid. Letting people export the audio would have turned this into a piracy conversation on day one.',
  },
  {
    n: '02',
    call: 'Pitch and speed move independently',
    instead: 'One combined vibe dial',
    why: 'One dial is easier to build and easier to explain. It is also wrong. People want a song slower without it going deeper, and tying the two together removes the exact control they came for.',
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
    why: 'I built it in violet first. It looked like a different app bolted onto Spotify. One accent colour, and the difference is carried by labels instead.',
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
   'Learning that the audio was off limits did not shrink the project. It produced the idea of saving settings instead of files, which is the only reason this feature could ever ship.'],
  ['Measuring beats arguing',
   'I was sure the pitch and speed controls were independent. Then I actually measured it and found one direction was wrong. A confident opinion did not survive five minutes of testing, which is rather the point of testing.'],
  ['Naming is design work',
   'Altered sounded like a rival to Spotify. Alter is a verb, so it describes what the listener does. Same feature, completely different reception.'],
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
            Turning a habit into a feature
          </h2>
          <p className="t-body mt-6 text-[#a7a7a7]">
            {BRAND.full} began as one line in a notebook. People already slow songs down and
            speed them up, all over TikTok and Reels, then go back to Spotify to actually
            listen. What if the song could just sound that way here, and stay that way?
            This is how that question became a design system and a working product.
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

        <SectionNav sections={SECTIONS} />

        {/* ── problem ── */}
        <div id="case-problem" className="mt-16 scroll-mt-24 grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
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

        {/* ── research artifacts ── */}
        <div id="case-research" className="mt-16 scroll-mt-24">
          <p className="t-caption mb-4 font-semibold uppercase tracking-[0.14em] text-[#1ed760]">Research</p>
          <h3 className="t-heading-sm mb-4 max-w-[24ch] text-white">Fourteen conversations, sixty notes</h3>
          <p className="t-body mb-8 max-w-[52ch] text-[#a7a7a7]">
            I spoke to people who already make slowed edits and people who had never heard of
            them. Grouping what they said is what turned a hunch into a brief.
          </p>
          <AffinityMap />
        </div>

        <div id="case-journey" className="mt-12 scroll-mt-24">
          <JourneyMap />
        </div>

        {/* ── constraint ── */}
        <div id="case-constraint" className="mt-16 scroll-mt-24 rounded-[4px] border border-[#282828] bg-[#121212] p-6 md:p-9">
          <p className="t-caption mb-4 font-semibold uppercase tracking-[0.14em] text-[#1ed760]">
            The constraint
          </p>
          <h3 className="t-heading-sm max-w-[24ch] text-white">
            The constraint that nearly killed it
          </h3>
          <div className="mt-6 grid gap-8 lg:grid-cols-2">
            <p className="t-body-sm text-[#a7a7a7]">
              Spotify does not let outside software touch the actual sound of a track, and it
              never will. That protection is what keeps the licensing deals in place. So this
              could never be a separate website sitting on top of Spotify. It has to be part
              of the Spotify app itself.
            </p>
            <p className="t-body-sm text-[#a7a7a7]">
              At first that looked like the end of the idea. It turned out to be the making of
              it. If the feature lives inside the app, it never needs to copy anything, and if
              it never copies anything, the artist cannot lose out. Every decision after this
              came from that one sentence.
            </p>
          </div>
        </div>

        {/* ── decisions ── */}
        <div id="case-decisions" className="mt-16 scroll-mt-24">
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

        {/* ── architecture and flow ── */}
        <div id="case-ia" className="mt-16 scroll-mt-24">
          <p className="t-caption mb-4 font-semibold uppercase tracking-[0.14em] text-[#1ed760]">Architecture</p>
          <h3 className="t-heading-sm mb-4 max-w-[26ch] text-white">Where the feature attaches</h3>
          <p className="t-body mb-8 max-w-[52ch] text-[#a7a7a7]">
            The hardest part was not adding screens. It was finding the two places this could
            live without asking anyone to learn a new part of the app.
          </p>
          <InfoArchitecture />
        </div>

        <div id="case-flow" className="mt-12 scroll-mt-24">
          <TaskFlow />
        </div>

        {/* ── process ── */}
        <div id="case-process" className="mt-16 scroll-mt-24">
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
            The greyscale pass is the one that earns its keep. If a screen only works because
            something is green, it does not work. Two screens failed that test and were
            rebuilt before any colour went near them.
          </p>
        </div>

        {/* ── design system ── */}
        <div id="case-system" className="mt-16 scroll-mt-24">
          <p className="t-caption mb-4 font-semibold uppercase tracking-[0.14em] text-[#1ed760]">Design system</p>
          <h3 className="t-heading-sm mb-4 max-w-[24ch] text-white">One set of parts, two densities</h3>
          <p className="t-body mb-8 max-w-[52ch] text-[#a7a7a7]">
            Mobile and desktop are the same components at different sizes. Nothing in the
            build refers to a raw colour, so a token change moves both at once.
          </p>
          <DesignSystemBoard />
        </div>

        {/* ── outro ── */}
        <div id="case-outro" className="mt-16 scroll-mt-24 border-t border-[#282828] pt-12">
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
            The best part was that this one refused to stay a mockup. Building it for real
            forced decisions the Figma file had let me dodge, and the first time I heard a
            track drop in key while the tempo stayed exactly where it was, the idea stopped
            being a pitch and became a product. That is the fun part of this job, and it
            does not happen in a static file.
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <button
              onClick={() => document.getElementById('try')?.scrollIntoView({ behavior: 'smooth' })}
              className="btn btn-primary btn-lg"
            >
              Hear it for yourself
            </button>
            <span className="t-body-sm text-[#a7a7a7]">
              The demo below runs the real engine, on our tracks or on yours.
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}
