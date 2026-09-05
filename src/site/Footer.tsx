import { BRAND } from '@/brand'
import { SpotifyMark } from './SpotifyMark'

const COLUMNS: [string, [string, string][]][] = [
  ['The concept', [
    ['try', 'Try it'],
    ['case', 'Case study'],
    ['product', 'The product'],
    ['walkthrough', 'How it works'],
    ['artists', 'For artists'],
  ]],
  ['The process', [
    ['case-research', 'Research and affinity map'],
    ['case-journey', 'User journey'],
    ['case-ia', 'Information architecture'],
    ['case-flow', 'Task flow'],
    ['case-system', 'Design system'],
  ]],
  // How it works lives in the first column, so this one starts at the app
  // surfaces rather than repeating the same anchor under a second name.
  ['The product', [
    ['in-app', 'In the app'],
    ['desktop', 'On the desktop'],
    ['carplay', 'In the car'],
    ['around', 'Around the world'],
    ['library', 'Your library'],
  ]],
]

export function Footer() {
  const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })

  return (
    <footer className="border-t border-(--line) bg-(--footer) py-14">
      <div className="shell">
        <div className="flex flex-wrap justify-between gap-12">
          <div className="max-w-[38ch]">
            <div className="mb-4 flex items-center gap-2.5">
              <SpotifyMark size={24} />
              <span className="t-body font-semibold text-(--ink)">
                {BRAND.host} <span className="text-(--accent-ink)">{BRAND.feature}</span>
              </span>
            </div>
            <p className="t-body-sm text-(--ink-muted)">
              A concept for a feature that lets listeners change the pitch, speed and tone of
              a track and keep that version, without a single copy being made.
            </p>
            <p className="t-body-sm mt-4 text-(--ink-muted)">
              Designed and built end to end: research, architecture, design system, and a
              working audio engine.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-x-12 gap-y-8 sm:grid-cols-3">
            {COLUMNS.map(([heading, links]) => (
              <div key={heading}>
                <h3 className="t-caption mb-4 font-semibold uppercase tracking-[0.12em] text-(--ink-muted)">
                  {heading}
                </h3>
                <ul className="grid gap-2.5">
                  {links.map(([id, label]) => (
                    <li key={id}>
                      <button onClick={() => go(id)}
                        className="t-body-sm text-left text-(--ink-muted) transition-colors hover:text-(--ink)">
                        {label}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 border-t border-(--line) pt-7">
          <p className="t-body-sm font-semibold text-(--ink)">An Abhinav Side Quest</p>
        </div>
        <p className="t-caption mt-4 text-(--ink-muted)">
          Not affiliated with, endorsed by, or connected to Spotify AB. Spotify is a
          trademark of Spotify AB, referenced here only to describe the design context.
        </p>
      </div>
    </footer>
  )
}
