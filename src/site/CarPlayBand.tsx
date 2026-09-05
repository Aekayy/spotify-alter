import { CarPlayNowPlaying, CarPlayVibes, CP_W, CP_H } from './mockups/CarPlayScreens'

/**
 * The car, as a section of the case study.
 *
 * It sits inside The product rather than beside it, because CarPlay is not a
 * separate idea. It is the same feature asked a harder question: what survives
 * when the person using it must not look at it.
 */

/**
 * A dashboard bezel. Deliberately plain: a thick dark surround, a soft inner
 * edge and nothing else. A photorealistic car interior would put the reader in
 * a showroom instead of in front of a screen, and the screen is the argument.
 */
function CarFrame({ scale, label, children }: { scale: number; label: string; children: React.ReactNode }) {
  const w = Math.round(CP_W * scale)
  const h = Math.round(CP_H * scale)
  return (
    <figure className="min-w-0">
      <div
        data-theme="dark"
        className="overflow-hidden rounded-[14px] bg-[#0a0a0a] p-[10px] ring-1 ring-white/10
                   shadow-[0_24px_60px_rgba(0,0,0,0.45)]"
        style={{ width: w + 20 }}
      >
        <div className="relative overflow-hidden rounded-[8px]" style={{ width: w, height: h }}>
          <div style={{ width: CP_W, height: CP_H, transform: `scale(${scale})`, transformOrigin: 'top left' }}>
            {children}
          </div>
        </div>
      </div>
      <figcaption className="t-body-sm mt-3 text-(--ink-muted)">{label}</figcaption>
    </figure>
  )
}

const FEATURES: [string, string][] = [
  [
    'Set it before you pull away',
    'The vibe list is one tap deep. Every row starts playing immediately, and nothing behind any of them opens a settings screen.',
  ],
  [
    'Change it by voice',
    'The only mid drive change a driver alone in the car gets. No list, no menu, and the road never leaves your eyes.',
  ],
  [
    'Hand it to a passenger',
    'Whoever holds the phone is not the one driving, so they get everything. The car reports what they picked and asks nothing of the driver.',
  ],
]

const LIMITS: [string, string][] = [
  ['2 sec', 'longest single glance'],
  ['12 sec', 'total for one task'],
  ['30 char', 'of non driving text'],
  ['5', 'custom buttons, icon only'],
]

export function CarPlayBand() {
  return (
    <section id="carplay" className="scroll-mt-20 border-t border-(--line) py-16">
      <div className="shell">
        <p className="t-caption mb-4 font-bold uppercase tracking-[0.14em] text-(--accent)">
          In the car
        </p>
        <h2 className="t-heading max-w-[22ch] text-(--ink)">Where you cannot look at it</h2>
        <p className="t-body mt-5 max-w-[62ch] text-(--ink-muted)">
          A car is the one place where the version you already made matters more than being able
          to make a new one. So the phone keeps the editing and the car gets a single decision:
          what should this drive sound like.
        </p>

        {/* No reveal class here. startReveal adds it to every direct child of
            a section's shell once the script is running, and writing it into
            the markup is the one thing that breaks the guarantee: a page whose
            script fails would render a column of blank space instead of
            content. A test exists for exactly this and it caught me. */}
        <div className="mt-10 flex flex-wrap gap-6">
          <CarFrame scale={0.6} label="Your version playing, with the setting named on the cover">
            <CarPlayNowPlaying altered />
          </CarFrame>
          <CarFrame scale={0.6} label="Fourteen vibes, one tap each, nothing nested behind them">
            <CarPlayVibes />
          </CarFrame>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-3">
          {FEATURES.map(([title, body]) => (
            <div key={title} className="rounded-(--radius-cards) bg-(--surface-2) p-5">
              <h3 className="t-sub text-(--ink)">{title}</h3>
              <p className="t-body-sm mt-2.5 text-(--ink-muted)">{body}</p>
            </div>
          ))}
        </div>

        {/* The budget the whole screen is designed against. Numbers rather than
            adjectives, because "glanceable" is a claim and two seconds is a
            constraint you can fail. */}
        <div className="mt-6 flex flex-wrap gap-x-10 gap-y-5 rounded-(--radius-cards) bg-(--surface-2) px-6 py-5">
          {LIMITS.map(([value, label]) => (
            <div key={label}>
              <div className="t-heading-sm text-(--accent)">{value}</div>
              <div className="t-body-sm mt-0.5 text-(--ink-muted)">{label}</div>
            </div>
          ))}
        </div>

        {/*
          The honest note, and it belongs in the case study rather than in a
          footnote nobody reads.

          A third party audio app cannot draw whatever it likes on a car screen.
          It hands Apple a template and Apple renders it. That is a real limit
          and pretending otherwise would make this section a pretty lie.
        */}
        <div className="mt-6 rounded-(--radius-cards) border border-(--line) p-6">
          <h3 className="t-sub text-(--ink)">What CarPlay actually allows</h3>
          <p className="t-body-sm mt-3 max-w-[74ch] text-(--ink-muted)">
            An audio app does not draw its own car interface. It composes Apple templates and the
            system renders them. Now Playing gives you a cover, the metadata, a transport and up to
            five buttons that can carry an icon and nothing else. Lists give you rows. Navigation is
            capped at five levels deep including the root.
          </p>
          <p className="t-body-sm mt-3 max-w-[74ch] text-(--ink-muted)">
            The Now Playing screen above is close to what the template really produces, including
            the background pulled from the cover art. The vibe list is not. Apple gives a third party
            rows rather than styled cards, so that screen is an exploration of what it could be if
            list styling opened up, not something anyone could ship this year. Both are here because
            the difference between them is the interesting part.
          </p>
        </div>
      </div>
    </section>
  )
}
