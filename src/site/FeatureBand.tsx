import { PhoneFrame } from './mockups/PhoneFrame'
import { PlayerScreen, SheetScreen, SavedScreen } from './mockups/Screens'

/**
 * The reference's dark feature band: a full bleed black section breaking the
 * page, a centred title, and three columns each carrying a device mockup above
 * its caption. The reference floats illustrations there; here each column shows
 * a different product surface, which does more work than an illustration would.
 *
 * These are static. Only the walkthrough phone animates, so the page has one
 * moving mockup rather than four competing for attention.
 */
const COLUMNS = [
  {
    screen: <PlayerScreen />,
    title: 'Every track has it',
    body: 'The control sits under the artwork. No menus, no separate app.',
  },
  {
    screen: <SheetScreen preset={{ pitch: -2, speed: 0.78, eq: [5, 0, 0, 0, 3], yours: true }} />,
    title: 'Move what you want',
    body: 'Pitch, speed and five bands of tone. All on one sheet.',
  },
  {
    screen: <SavedScreen />,
    title: 'Keep it in a tap',
    body: 'Saved to your library. It plays your way from then on.',
  },
]

export function FeatureBand() {
  return (
    <section id="in-app" className="scroll-mt-20 bg-(--page) py-16 md:py-20">
      <div className="shell">
        <div className="mx-auto mb-14 max-w-[46ch] text-center">
          <p className="t-caption mb-4 font-semibold uppercase tracking-[0.14em] text-(--accent-ink)">
            In the app
          </p>
          <h2 className="t-heading-sm text-(--ink)">It lives where you already listen</h2>
        </div>

        <div className="grid gap-12 sm:grid-cols-3 sm:gap-6">
          {COLUMNS.map((c) => (
            <div key={c.title} className="flex min-w-0 flex-col items-center text-center">
              <PhoneFrame scale={0.44}>{c.screen}</PhoneFrame>
              <h3 className="t-body mt-8 font-semibold text-(--ink)">{c.title}</h3>
              <p className="t-body-sm mt-2 max-w-[30ch] text-(--ink-muted)">{c.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
